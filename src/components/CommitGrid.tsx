import React, { useState, useMemo } from 'react';
import { Calendar, AlertTriangle, HelpCircle } from 'lucide-react';
import type { Repository } from '../utils/githubService';

interface CommitGridProps {
  repos: Repository[];
}

interface CalendarDay {
  date: Date;
  dateStr: string;
  total: number;
  suspicious: number;
  real: number;
}

export const CommitGrid: React.FC<CommitGridProps> = ({ repos }) => {
  const [hoveredDay, setHoveredDay] = useState<CalendarDay | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // 1. Gather all commits and group by date (YYYY-MM-DD)
  const commitsByDate = useMemo(() => {
    const counts: Record<string, { total: number; suspicious: number; real: number }> = {};
    
    repos.forEach(repo => {
      if (!repo.recentCommits) return;
      repo.recentCommits.forEach(commit => {
        if (!commit.date) return;
        
        const dateKey = commit.date.split('T')[0]; // Format: YYYY-MM-DD
        if (!counts[dateKey]) {
          counts[dateKey] = { total: 0, suspicious: 0, real: 0 };
        }
        
        counts[dateKey].total++;
        if (commit.isSuspicious) {
          counts[dateKey].suspicious++;
        } else {
          counts[dateKey].real++;
        }
      });
    });
    
    return counts;
  }, [repos]);

  // 2. Generate 53 weeks (371 days) ending today, aligned to Sundays
  const { weeks, totalCommits, totalSuspicious } = useMemo(() => {
    const days: CalendarDay[] = [];
    const today = new Date();
    
    const startDate = new Date();
    startDate.setDate(today.getDate() - 364);
    
    const startDayOfWeek = startDate.getDay();
    startDate.setDate(startDate.getDate() - startDayOfWeek);
    
    const runner = new Date(startDate);
    let commitsSum = 0;
    let suspiciousSum = 0;

    while (runner <= today) {
      const dateStr = runner.toISOString().split('T')[0];
      const stats = commitsByDate[dateStr] || { total: 0, suspicious: 0, real: 0 };
      
      commitsSum += stats.total;
      suspiciousSum += stats.suspicious;

      days.push({
        date: new Date(runner),
        dateStr,
        ...stats
      });
      runner.setDate(runner.getDate() + 1);
    }

    const chunkedWeeks: CalendarDay[][] = [];
    for (let i = 0; i < days.length; i += 7) {
      chunkedWeeks.push(days.slice(i, i + 7));
    }

    return {
      weeks: chunkedWeeks,
      totalCommits: commitsSum,
      totalSuspicious: suspiciousSum
    };
  }, [commitsByDate]);

  const getCellColor = (day: CalendarDay) => {
    if (day.total === 0) return 'heatmap-cell-empty';
    
    const cheatRatio = day.suspicious / day.total;
    if (day.suspicious > 0) {
      if (cheatRatio === 1) return 'heatmap-cell-fluff-high';
      if (day.suspicious >= 5) return 'heatmap-cell-fluff-medium';
      return 'heatmap-cell-fluff-low';
    }
    
    if (day.total <= 2) return 'heatmap-cell-authentic-low';
    if (day.total <= 5) return 'heatmap-cell-authentic-medium';
    return 'heatmap-cell-authentic-high';
  };

  const handleMouseMove = (e: React.MouseEvent, day: CalendarDay) => {
    // Position fixed relative to viewport for 100% accurate absolute centering
    setTooltipPos({
      x: e.clientX,
      y: e.clientY - 42
    });
    setHoveredDay(day);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const monthLabels = useMemo(() => {
    const labels: { text: string; colIndex: number }[] = [];
    let lastMonth = -1;
    
    weeks.forEach((week, weekIdx) => {
      const firstDayOfMonth = week[0].date;
      const month = firstDayOfMonth.getMonth();
      if (month !== lastMonth && weekIdx < 50) {
        labels.push({
          text: firstDayOfMonth.toLocaleDateString(undefined, { month: 'short' }),
          colIndex: weekIdx
        });
        lastMonth = month;
      }
    });
    
    return labels;
  }, [weeks]);

  return (
    <div className="mac-card animate-fade-in text-left">
      <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-system)', paddingBottom: '12px', marginBottom: '12px', gap: '8px', flexWrap: 'wrap' }}>
        <div>
          <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
            <Calendar size={15} className="text-system-blue" />
            <span>Contribution Integrity Heatmap</span>
          </h3>
          <p style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
            Gray: inactive | Greens: authentic | Orange/Reds: flagged fluff commits
          </p>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '11px', backgroundColor: 'var(--system-gray-bg)', border: '1px solid var(--border-system)', borderRadius: '6px', padding: '3px 10px' }}>
          <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Sum: {totalCommits} commits</span>
          {totalSuspicious > 0 && (
            <span style={{ color: 'var(--system-red-text)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '2px' }}>
              <AlertTriangle size={11} />
              <span>{totalSuspicious} flagged</span>
            </span>
          )}
        </div>
      </div>

      <div className="relative overflow-x-auto pb-2 select-none">
        <div style={{ minWidth: '670px' }} className="px-1 py-1">
          {/* Months header */}
          <div className="relative text-[10px] text-gray-500 font-bold mb-1.5" style={{ height: '16px' }}>
            {monthLabels.map((lbl, idx) => (
              <span
                key={idx}
                className="absolute"
                style={{ left: `${lbl.colIndex * 13 + 32}px` }}
              >
                {lbl.text}
              </span>
            ))}
          </div>

          <div className="flex gap-2">
            {/* Days labels */}
            <div className="flex flex-col justify-around text-[9px] text-gray-400 pr-1 shrink-0 text-right" style={{ height: '90px', width: '24px', fontWeight: 500 }}>
              <span>Sun</span>
              <span>Tue</span>
              <span>Thu</span>
              <span>Sat</span>
            </div>

            {/* Heatmap Grid */}
            <div className="flex gap-[2px]">
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="flex flex-col gap-[2px]">
                  {week.map(day => (
                    <div
                      key={day.dateStr}
                      className={`heatmap-cell ${getCellColor(day)}`}
                      onMouseMove={(e) => handleMouseMove(e, day)}
                      onMouseLeave={() => setHoveredDay(null)}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Grid Legend */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px', marginTop: '12px', borderTop: '1px solid var(--border-system)', paddingTop: '10px', fontSize: '11px', color: 'var(--text-muted)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>Authentic:</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
              <span className="heatmap-legend-cell heatmap-cell-empty"></span>
              <span className="heatmap-legend-cell heatmap-cell-authentic-low"></span>
              <span className="heatmap-legend-cell heatmap-cell-authentic-medium"></span>
              <span className="heatmap-legend-cell heatmap-cell-authentic-high"></span>
            </div>
            <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>Low → High</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', borderLeft: '1px solid var(--border-system)', paddingLeft: '16px' }}>
            <span>Flagged:</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
              <span className="heatmap-legend-cell heatmap-cell-fluff-low"></span>
              <span className="heatmap-legend-cell heatmap-cell-fluff-medium"></span>
              <span className="heatmap-legend-cell heatmap-cell-fluff-high"></span>
            </div>
            <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>Low → 100%</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px' }}>
          <HelpCircle size={11} className="text-system-blue" />
          <span>Hover cells to inspect.</span>
        </div>
      </div>

      {/* Tooltip Overlay */}
      {hoveredDay && (
        <div
          style={{
            position: 'fixed',
            left: `${tooltipPos.x}px`,
            top: `${tooltipPos.y}px`,
            transform: 'translate(-50%, -100%)',
            pointerEvents: 'none',
            zIndex: 9999,
            backgroundColor: '#FFFFFF',
            color: 'var(--text-primary)',
            borderRadius: '8px',
            padding: '8px 12px',
            fontSize: '11px',
            lineHeight: '1.4',
            boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
            border: '1px solid var(--border-system)',
            textAlign: 'left'
          }}
        >
          <div style={{ fontWeight: '600', color: 'var(--text-primary)', marginBottom: '4px' }}>{formatDate(hoveredDay.date)}</div>
          {hoveredDay.total === 0 ? (
            <div style={{ color: 'var(--text-muted)' }}>No commits logged.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--system-green)' }}></span>
                <span>{hoveredDay.real} authentic commits</span>
              </div>
              {hoveredDay.suspicious > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--system-red-text)', fontWeight: '600' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--system-red)' }}></span>
                  <span>{hoveredDay.suspicious} flagged fluff</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
