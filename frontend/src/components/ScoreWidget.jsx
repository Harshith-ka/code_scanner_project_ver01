import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { ShieldCheck, ShieldAlert, Cpu } from 'lucide-react';

ChartJS.register(ArcElement, Tooltip, Legend);

const ScoreWidget = ({ score, snippetClass }) => {
    let statusColor = '#3b82f6'; // blue
    let statusText = 'Excellent';

    if (score < 40) {
        statusColor = '#ef4444'; // red
        statusText = 'Critical Risk';
    } else if (score < 70) {
        statusColor = '#f97316'; // orange
        statusText = 'Moderate Risk';
    } else if (score < 90) {
        statusColor = '#eab308'; // yellow
        statusText = 'Low Risk';
    } else {
        statusColor = '#22c55e'; // green
    }

    const data = {
        labels: ['Score', 'Remaining'],
        datasets: [
            {
                data: [score, 100 - score],
                backgroundColor: [statusColor, 'rgba(255, 255, 255, 0.05)'],
                borderWidth: 0,
                circumference: 270,
                rotation: 225,
                cutout: '80%',
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
            legend: { display: false },
            tooltip: { enabled: false }
        }
    };

    return (
        <div className="bg-slate-800/40 rounded-xl p-6 border border-slate-700/50 relative overflow-hidden">
            {/* Background glow based on score */}
            <div
                className="absolute -top-10 -right-10 w-40 h-40 blur-3xl opacity-20"
                style={{ backgroundColor: statusColor }}
            ></div>

            <div className="flex flex-col md:flex-row items-center justify-between gap-6">

                {/* Chart Section */}
                <div className="relative w-40 h-40 flex-shrink-0">
                    <Doughnut data={data} options={options} />
                    <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
                        <span className="text-3xl font-bold text-white tracking-tighter" style={{ color: statusColor }}>
                            {score}
                        </span>
                        <span className="text-xs text-slate-400 font-medium uppercase tracking-wider mt-1">
                            / 100
                        </span>
                    </div>
                </div>

                {/* Info Section */}
                <div className="flex-1 space-y-4 w-full">
                    <div>
                        <h3 className="text-lg font-semibold text-slate-200 flex items-center">
                            System Health
                            {score >= 90 ? (
                                <ShieldCheck className="w-5 h-5 ml-2 text-green-500" />
                            ) : (
                                <ShieldAlert className="w-5 h-5 ml-2 text-red-500" />
                            )}
                        </h3>
                        <p className="text-sm text-slate-400 mt-1">
                            Security grading based on detected vulnerabilities and severity weights.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="bg-slate-900/50 rounded-lg p-3 border border-white/5">
                            <p className="text-xs text-slate-500 uppercase font-semibold mb-1">Status</p>
                            <p className="font-semibold" style={{ color: statusColor }}>{statusText}</p>
                        </div>
                        <div className="bg-slate-900/50 rounded-lg p-3 border border-white/5 relative overflow-hidden group">
                            <div className="absolute inset-0 bg-blue-500/10 translate-y-full group-hover:translate-y-0 transition-transform"></div>
                            <p className="text-xs text-slate-500 uppercase font-semibold mb-1 flex items-center">
                                <Cpu className="w-3 h-3 mr-1" />
                                ML Classification
                            </p>
                            <p className={`font-semibold z-10 relative ${snippetClass === 'Safe' ? 'text-green-400' : 'text-orange-400'}`}>
                                {snippetClass || 'N/A'}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ScoreWidget;
