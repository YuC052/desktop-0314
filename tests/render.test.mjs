import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { existsSync, rmSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import ffmpegStatic from 'ffmpeg-static'

const root = fileURLToPath(new URL('..', import.meta.url))
const tmpOut = resolve(root, 'outputs/.render-test')

function findFfmpeg() {
  if (process.env.FFMPEG_PATH && existsSync(process.env.FFMPEG_PATH)) return process.env.FFMPEG_PATH
  if (ffmpegStatic && existsSync(ffmpegStatic)) return ffmpegStatic
  return 'ffmpeg'
}

function execFilePromise(cmd, args, opts = {}) {
  return new Promise((resolveRun, rejectRun) => {
    const proc = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'], ...opts })
    let stdout = ''
    let stderr = ''
    proc.stdout.on('data', d => { stdout += d.toString() })
    proc.stderr.on('data', d => { stderr += d.toString() })
    proc.on('error', rejectRun)
    proc.on('close', code => resolveRun({ code, stdout, stderr }))
  })
}

async function run() {
  const ffmpegPath = findFfmpeg()
  rmSync(tmpOut, { recursive: true, force: true })
  try {
    // 1. Verify multi-season batch export + season alias resolution (S1 ep03, S2 s2e01->ep05, S3 s3e01->ep09, S4 s4e01->ep13, S5 s5e01->ep17)
    const res = await execFilePromise(
      process.execPath,
      [
        resolve(root, 'tools/render.mjs'),
        '--ep=ep03,s2e01,s3e01,s4e01,s5e01',
        '--aspect=9:16',
        '--fps=15',
        '--scale=0.5',
        '--duration=3',
        '--out=outputs/.render-test'
      ],
      { cwd: root }
    )
    assert.equal(res.code, 0, `render.mjs 执行失败:\n${res.stdout}\n${res.stderr}`)

    const expectedIds = ['ep03', 'ep05', 'ep09', 'ep13', 'ep17']
    const summaries = []
    for (const id of expectedIds) {
      const mp4 = resolve(tmpOut, `${id}-9x16-15fps-540x960.mp4`)
      assert.ok(existsSync(mp4), `未生成目标 MP4 文件: ${mp4}`)
      assert.ok(statSync(mp4).size > 50_000, `生成的 MP4 体积异常偏小: ${mp4}`)

      // Probe video & audio streams and verify non-silent audio via ffmpeg volumedetect
      const probe = await execFilePromise(ffmpegPath, [
        '-hide_banner',
        '-i', mp4,
        '-af', 'volumedetect',
        '-f', 'null',
        '-'
      ])
      assert.equal(probe.code, 0, `ffmpeg 解码校验失败 (${id}):\n${probe.stderr}`)
      assert.match(probe.stderr, /Video:\s*h264/i, `${id} 缺少 H.264 视频流`)
      assert.match(probe.stderr, /540x960/, `${id} 视频分辨率不匹配 540x960`)
      assert.match(probe.stderr, /bt709/i, `${id} 视频色彩空间未标记 BT.709`)
      assert.match(probe.stderr, /Audio:\s*aac.*44100 Hz,\s*stereo/i, `${id} 缺少 44.1kHz 立体声 AAC 音轨`)
      const meanVol = /mean_volume:\s*([-\d.]+)\s*dB/.exec(probe.stderr)
      assert.ok(meanVol, `${id} 未检测到音频能量`)
      assert.ok(Number(meanVol[1]) > -60, `${id} 音频轨近似静音 (${meanVol[1]} dB)`)
      summaries.push(`${id}=${(statSync(mp4).size / 1024).toFixed(0)}KB/${meanVol[1]}dB`)
    }

    // 2. Verify unknown episode spec fails loudly instead of silently falling back to ep01
    const bad = await execFilePromise(
      process.execPath,
      [resolve(root, 'tools/render.mjs'), '--ep=nonexistent99', '--duration=1', '--out=outputs/.render-test'],
      { cwd: root }
    )
    assert.notEqual(bad.code, 0, '未知剧集标识应当报错退出')
    assert.match(bad.stderr, /未知剧集标识/, '错误信息应明确提示未知剧集标识')

    console.log(
      `RENDER TEST PASS: Multi-season MP4 (${summaries.join(', ')}) + H.264 BT.709 540x960@15fps + AAC 44.1kHz stereo + invalid-ep guard OK`
    )
  } finally {
    rmSync(tmpOut, { recursive: true, force: true })
  }
}

run().catch(err => {
  console.error('RENDER TEST FAIL:', err)
  process.exitCode = 1
})
