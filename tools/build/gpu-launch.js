// Chọn GPU NVIDIA theo card được hàng đợi cấp.
const { execFileSync } = require('child_process');
module.exports = function gpuLaunchArgs() {
  const card = process.env.GPU || '1080';
  const list = JSON.parse(execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', 'E:/CLAUDE CODE/scripts/gpu-luid.ps1'], { encoding: 'utf8' }));
  const gpu = list.find(x => x.name.includes(card));
  if (!gpu || !gpu.luid) throw new Error(`Không tìm thấy GPU ${card} để chạy kiểm tra`);
  return ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization', `--use-adapter-luid=${gpu.luid}`];
};
