import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { existsSync, rmSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import ffmpegStatic from 'ffmpeg-static'

const root = fileURLToPath(new URL('..', import.meta.url))
const tmpOut = resolve(root, 'outputs/.render-test')
const sampleMp4 = resolve(tmpOut, 'ep03-9x16-15fps-540x960.mp4')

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
  rmSync(tmpOut, { recursive: true, force: true })
  try {
    const res = await execFilePromise(
      process.execPath,
      [resolve(root, 'tools/render.mjs'), '--ep=ep03', '--aspect=9:16', '--fps=15', '--scale=0.5', '--duration=4', '--out=outputs/.render-test'],
      { cwd: root }
    )
    assert.equal(res.code, 0, `render.mjs 执行失败:\n${res.stdout}\n${res.stderr}`)
    assert.ok(existsSync(sampleMp4), '未生成目标 MP4 文件')
    assert.ok(statSync(sampleMp4).size > 100_000, '生成的 MP4 体积异常偏小')

    // Probe video & audio streams and verify non-silent audio via ffmpeg volumedetect
    const probe = await execFilePromise(ffmpegStatic, [
      '-hide_banner',
      '-i', sampleMp4,
      '-af', 'volumedetect',
      '-f', 'null',
      '-'
    ])
    assert.equal(probe.code, 0, `ffmpeg 解码校验失败:\n${probe.stderr}`)
    assert.match(probe.stderr, /Video:\s*h264/i, '缺少 H.264 视频流')
    assert.match(probe.stderr, /540x960/, '视频分辨率不匹配 540x960')
    assert.match(probe.stderr, /bt709/i, '视频色彩空间未标记 BT.709')
    assert.match(probe.stderr, /Audio:\s*aac.*44100 Hz,\s*stereo/i, '缺少 44.1kHz 立体声 AAC 音轨')
    const meanVol = /mean_volume:\s*([-\d.]+)\s*dB/.exec(probe.stderr)
    assert.ok(meanVol, '未检测到音频能量')
    assert.ok(Number(meanVol[1]) > -60, `音频轨近似静音 (${meanVol[1]} dB)`)

    console.log(
      `RENDER TEST PASS: ${sampleMp4} (${(statSync(sampleMp4).size / 1024).toFixed(0)} KB, H.264 BT.709 540x960@15fps + AAC 44.1kHz stereo, mean_volume=${meanVol[1]} dB)`
    )
  } finally {
    rmSync(tmpOut, { recursive: true, force: true })
  }
}

run().catch(err => {
  console.error('RENDER TEST FAIL:', err)
  process.exitCode = 1
})
