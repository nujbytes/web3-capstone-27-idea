import React, { useEffect, useState } from 'react';
import { apiFetch } from '../services/api';

const ReportsPage = () => {
  const [period, setPeriod] = useState('weekly');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true);
        const res = await apiFetch(`/checkins/report?period=${period}`);
        setReport(res.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [period]);

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <h2>Completion Reports (MongoDB Aggregation)</h2>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            className={`btn ${period === 'weekly' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setPeriod('weekly')}
          >
            Weekly (7 Days)
          </button>
          <button
            className={`btn ${period === 'monthly' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setPeriod('monthly')}
          >
            Monthly (30 Days)
          </button>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {loading || !report ? (
        <div className="card">Loading report...</div>
      ) : (
        <>
          <div className="grid-3">
            <div className="card">
              <div style={{ color: '#64748b', fontSize: '0.85rem' }}>Date Window</div>
              <div style={{ fontWeight: 700, marginTop: '0.25rem' }}>
                {report.startDate} to {report.endDate}
              </div>
            </div>
            <div className="card">
              <div style={{ color: '#64748b', fontSize: '0.85rem' }}>Total Check-Ins</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 700 }}>{report.totalCompletedCheckIns}</div>
            </div>
            <div className="card">
              <div style={{ color: '#64748b', fontSize: '0.85rem' }}>Overall Completion Rate</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#0284c7' }}>
                {report.overallCompletionRate}%
              </div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '1rem' }}>Habit-Wise Completion</h3>
            {report.habitBreakdown.length === 0 ? (
              <p>No active habits yet.</p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Habit</th>
                    <th>Category</th>
                    <th>Completed</th>
                    <th>Rate</th>
                    <th style={{ width: '30%' }}>Progress</th>
                  </tr>
                </thead>
                <tbody>
                  {report.habitBreakdown.map((h) => (
                    <tr key={h._id}>
                      <td><strong>{h.title}</strong></td>
                      <td><span className="badge">{h.category}</span></td>
                      <td>{h.completedDays} / {h.expectedDays} days</td>
                      <td>{h.completionRate}%</td>
                      <td>
                        <div className="progress-bar-bg">
                          <div
                            className="progress-bar-fill"
                            style={{ width: `${Math.min(100, h.completionRate)}%` }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '1rem' }}>Daily Activity Log</h3>
            {report.dailyBreakdown.length === 0 ? (
              <p>No check-ins recorded in this period.</p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Date (UTC)</th>
                    <th>Habits Completed</th>
                    <th>Total Target Units</th>
                  </tr>
                </thead>
                <tbody>
                  {report.dailyBreakdown.map((d) => (
                    <tr key={d.date}>
                      <td>{d.date}</td>
                      <td>{d.completedHabits}</td>
                      <td>{d.totalUnitsCompleted}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default ReportsPage;
