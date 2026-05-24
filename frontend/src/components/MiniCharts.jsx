export default function MiniCharts({ verdictData = [], categoryData = [] }) {
  const total = verdictData.reduce((sum, item) => sum + Number(item.value || 0), 0) || 1;
  const maxCategory = Math.max(...categoryData.map(item => Number(item.value || 0)), 1);
  const colors = ['#EF4444', '#EAB308', '#F97316', '#22C55E', '#6B7280', '#8B5CF6'];
  let start = 0;
  const gradient = verdictData.map((item, index) => {
    const end = start + (Number(item.value || 0) / total) * 100;
    const part = `${colors[index % colors.length]} ${start}% ${end}%`;
    start = end;
    return part;
  }).join(', ');
  return (
    <section className="charts-grid reveal">
      <article className="chart-card glass"><h3>Verdict Distribution</h3><div className="donut" style={{ background: `conic-gradient(${gradient || '#333 0 100%'})` }} /><div className="legend">{verdictData.map((item, index)=><span key={item.name}><i style={{background: colors[index % colors.length]}} /> {item.name} {Math.round((item.value/total)*100)}%</span>)}</div></article>
      <article className="chart-card glass"><h3>Category Breakdown</h3><div className="category-bars">{categoryData.map(item=><div className="category-row" key={item.name}><span>{item.name}</span><div><b style={{ width: `${(Number(item.value || 0)/maxCategory)*100}%` }} /></div><strong>{item.value}</strong></div>)}</div></article>
      <article className="chart-card glass"><h3>Common Risk Flags</h3><div className="category-bars">{['Urgency Language','No Source Cited','Sensational Wording','Image/Text Mismatch','Missing Context','Forwarded Pattern'].map((flag, i)=><div className="category-row" key={flag}><span>{flag}</span><div><b style={{ width: `${92 - i*10}%` }} /></div><strong>{92 - i*10}</strong></div>)}</div></article>
      <article className="chart-card glass"><h3>Analyses Over Time</h3><div className="bar-chart">{Array.from({length: 12}, (_, i)=><div className="bar-stack" key={i}><span style={{height: `${30 + ((i*13)%62)}%`}}/><small>D{i+1}</small></div>)}</div></article>
    </section>
  );
}
