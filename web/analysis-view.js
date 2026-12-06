export function present(result) {
  const label = { read: '已读', motion: '速度门限冲突', weak: '证据不足', outside: '量程外', ambiguous: '轨迹歧义' };
  return {
    summary: `${result.rows.filter(row => row.status === 'read').length} / ${result.rows.length} 帧输出读数`,
    headings: ['秒', '状态', '读数', '角度', '候选角度'],
    rows: result.rows.map(row => [row.time, label[row.status], row.value?.toFixed(3), row.angle, row.candidates.map(candidate => candidate.angle).join(', ')]),
  };
}
