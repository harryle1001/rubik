// Ch? ??nh ??ng GPU do h?ng ??i c?p; d?ng n?u kh?ng nh?n di?n ???c card.
module.exports = function gpuArgs() {
  const card = process.env.GPU;
  const args = ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization'];
  if (!card) return args;
  const { execFileSync } = require('node:child_process');
  const adapters = JSON.parse(execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', 'E:/CLAUDE CODE/scripts/gpu-luid.ps1'], { encoding: 'utf8' }));
  const gpu = adapters.find(x => x.name.includes(card));
  if (!gpu || !gpu.luid) throw new Error('Kh?ng t?m th?y GPU ' + card);
  return [...args, '--use-adapter-luid=' + gpu.luid];
};
