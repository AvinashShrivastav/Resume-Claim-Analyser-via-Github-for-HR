import React from 'react';
import { BarChart3, PieChart, AlertTriangle, ShieldCheck } from 'lucide-react';
import type { ProfileAnalysis } from '../utils/githubService';

interface VisualsProps {
  analysis: ProfileAnalysis;
}

export const Visuals: React.FC<VisualsProps> = ({ analysis }) => {
  const { languageMetrics, totalCommitsAudited, overallCheatRatio } = analysis;

  // Prepare Language Data (Top 5)
  const languagesList = Object.entries(languageMetrics)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Prepare Commit Health Data
  const cheatPercent = Math.round(overallCheatRatio * 100);
  const realPercent = Math.max(0, 100 - cheatPercent);

  // Donut chart calculations
  const radius = 35;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffsetCheat = circumference * (1 - cheatPercent / 100);
  const strokeDashoffsetReal = circumference * (1 - realPercent / 100);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      
      {/* Commit Integrity Donut */}
      <div className="mac-card text-left flex flex-col justify-between mb-0">
        <div>
          <h3 className="text-sm font-bold text-gray-800 mb-0.5 flex items-center gap-2">
            <PieChart size={16} className="text-system-blue" />
            <span>Commit Integrity Breakdown</span>
          </h3>
          <p className="text-xs text-gray-400 mb-4">
            Audited commits categorized by substantive code changes vs. trivial metadata
          </p>
        </div>

        {totalCommitsAudited === 0 ? (
          <div className="h-36 flex items-center justify-center text-gray-400 italic text-xs">
            No commits audited
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-center justify-around gap-6 py-2">
            
            {/* SVG Donut */}
            <div className="relative w-32 h-32 shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                {/* Background Ring */}
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  stroke="#F2F2F7"
                  fill="none"
                  strokeWidth={strokeWidth}
                />
                
                {/* Trivial Commits Arc */}
                {cheatPercent > 0 && (
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    strokeWidth={strokeWidth}
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffsetCheat}
                    strokeLinecap="round"
                    style={{
                      stroke: 'var(--system-red)',
                      transform: 'rotate(0deg)',
                      transformOrigin: '50% 50%'
                    }}
                  />
                )}
                
                {/* Substantive Commits Arc */}
                {realPercent > 0 && (
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    strokeWidth={strokeWidth}
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffsetReal}
                    strokeLinecap="round"
                    style={{
                      stroke: 'var(--system-green)',
                      transform: `rotate(${cheatPercent * 3.6}deg)`,
                      transformOrigin: '50% 50%'
                    }}
                  />
                )}
              </svg>
              
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-black text-gray-800">{analysis.integrityScore}%</span>
                <span className="text-[9px] uppercase font-bold text-gray-400 tracking-wider">Integrity</span>
              </div>
            </div>

            {/* Labels Legend */}
            <div className="space-y-2 flex-1 w-full max-w-44 text-xs">
              <div className="flex items-center justify-between border-b border-gray-150 pb-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-system-green block"></span>
                  <span className="text-gray-650">Substantive Code</span>
                </div>
                <span className="font-bold text-gray-800 font-mono">{realPercent}%</span>
              </div>

              <div className="flex items-center justify-between border-b border-gray-150 pb-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-system-red block"></span>
                  <span className="text-gray-650">Trivial / Fluff</span>
                </div>
                <span className="font-bold text-system-red-text font-mono">{cheatPercent}%</span>
              </div>

              <div className="text-[10px] pt-1 flex items-start gap-1">
                {cheatPercent > 40 ? (
                  <>
                    <AlertTriangle size={11} className="text-system-red shrink-0 mt-0.5" />
                    <span className="text-system-red-text font-semibold leading-normal">Trivial changes flagged.</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck size={11} className="text-system-green shrink-0 mt-0.5" />
                    <span className="text-system-green-text font-semibold leading-normal">Stable codebase integrity.</span>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Language Mastery Bar Chart */}
      <div className="mac-card text-left flex flex-col justify-between mb-0">
        <div>
          <h3 className="text-sm font-bold text-gray-800 mb-0.5 flex items-center gap-2">
            <BarChart3 size={16} className="text-system-blue" />
            <span>Language Footprint</span>
          </h3>
          <p className="text-xs text-gray-400 mb-4">
            Aggregated language bytes written in original code projects
          </p>
        </div>

        {languagesList.length === 0 ? (
          <div className="h-36 flex items-center justify-center text-gray-400 italic text-xs">
            No languages detected in audited codebases
          </div>
        ) : (
          <div className="space-y-3 py-1">
            {languagesList.map(([lang, percent]) => {
              // Color helper per language
              const getLangColor = (l: string) => {
                const maps: Record<string, string> = {
                  TypeScript: '#3178c6',
                  JavaScript: '#E6A100',
                  Python: '#3572A5',
                  Go: '#00ADD8',
                  Rust: '#dea584',
                  'C++': '#f34b7d',
                  Java: '#b07219',
                  HTML: '#e34c26',
                  CSS: '#563d7c'
                };
                return maps[l] || '#5856D6'; // fallback
              };

              const color = getLangColor(lang);

              return (
                <div key={lang} className="space-y-1">
                  <div className="flex justify-between items-center text-xs font-semibold">
                    <span className="text-gray-700 font-mono">{lang}</span>
                    <span className="text-gray-500 font-mono">{percent}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-gray-100 border border-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-1000"
                      style={{
                        width: `${percent}%`,
                        backgroundColor: color
                      }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      
    </div>
  );
};
