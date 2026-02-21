'use client';

import { useState } from 'react';
import { Trash2, ChevronRight, AlertTriangle, Minus, ArrowUp } from 'lucide-react';

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  priority: 'HIGH' | 'MED' | 'LOW';
  xpReward: number;
  category: string;
}

interface QuestLogProps {
  tasks: Task[];
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

const PRIORITY_CONFIG = {
  HIGH: {
    color: 'var(--status-danger)',
    bgColor: 'rgba(200, 74, 58, 0.06)',
    borderColor: 'rgba(200, 74, 58, 0.25)',
    icon: AlertTriangle,
    label: 'CRITICAL',
    barClass: 'arc-bar-danger',
  },
  MED: {
    color: 'var(--status-warn)',
    bgColor: 'rgba(200, 160, 58, 0.06)',
    borderColor: 'rgba(200, 160, 58, 0.2)',
    icon: ArrowUp,
    label: 'STANDARD',
    barClass: 'arc-bar-xp',
  },
  LOW: {
    color: 'var(--teal)',
    bgColor: 'rgba(58, 138, 110, 0.05)',
    borderColor: 'rgba(58, 138, 110, 0.18)',
    icon: Minus,
    label: 'OPTIONAL',
    barClass: 'arc-bar-quest',
  },
};

function TaskItem({
  task,
  index,
  onToggle,
  onDelete,
}: {
  task: Task;
  index: number;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const [flash, setFlash] = useState(false);
  const config = PRIORITY_CONFIG[task.priority];
  const Icon = config.icon;

  const handleToggle = () => {
    if (!task.completed) {
      setFlash(true);
      setTimeout(() => setFlash(false), 500);
    }
    onToggle();
  };

  return (
    <div
      className="anim-fadein"
      style={{
        backgroundColor: flash
          ? 'rgba(74, 170, 110, 0.12)'
          : task.completed
          ? 'transparent'
          : config.bgColor,
        border: `1px solid ${task.completed ? 'var(--border-dim)' : config.borderColor}`,
        padding: '10px 12px',
        marginBottom: 4,
        transition: 'background-color 0.3s, border-color 0.3s, opacity 0.3s',
        opacity: task.completed ? 0.4 : 1,
        position: 'relative',
        // Clipped corner on top-right
        clipPath: task.completed
          ? 'none'
          : 'polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 0 100%)',
      }}
    >
      {/* Priority accent line on left edge */}
      {!task.completed && (
        <div style={{
          position: 'absolute',
          left: 0, top: 0, bottom: 0,
          width: 2,
          backgroundColor: config.color,
        }} />
      )}

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, paddingLeft: 4 }}>

        {/* Index number */}
        <span style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 9,
          color: 'var(--text-dim)',
          paddingTop: 2,
          minWidth: 16,
          flexShrink: 0,
        }}>
          {String(index + 1).padStart(2, '0')}
        </span>

        {/* Checkbox */}
        <input
          type="checkbox"
          checked={task.completed}
          onChange={handleToggle}
          style={{ marginTop: 3 }}
        />

        {/* Priority icon */}
        <Icon size={11} style={{ color: config.color, flexShrink: 0, marginTop: 3 }} />

        {/* Task content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <span style={{
            fontFamily: 'var(--font-ui)',
            fontWeight: task.completed ? 400 : 600,
            fontSize: 13,
            color: task.completed ? 'var(--text-dim)' : 'var(--text-primary)',
            textDecoration: task.completed ? 'line-through' : 'none',
            lineHeight: 1.4,
            display: 'block',
            wordBreak: 'break-word',
          }}>
            {task.text}
          </span>

          {/* Tags row */}
          <div style={{ display: 'flex', gap: 8, marginTop: 4, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 9,
              color: config.color,
              letterSpacing: '0.1em',
            }}>
              {config.label}
            </span>
            {task.category && (
              <>
                <ChevronRight size={8} style={{ color: 'var(--text-dim)' }} />
                <span style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 9,
                  color: 'var(--text-dim)',
                  letterSpacing: '0.08em',
                }}>
                  {task.category}
                </span>
              </>
            )}
          </div>
        </div>

        {/* XP reward */}
        <div style={{
          flexShrink: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: 2,
        }}>
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 10,
            color: task.completed ? 'var(--text-dim)' : 'var(--accent)',
          }}>
            +{task.xpReward}
          </span>
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 8,
            color: 'var(--text-dim)',
            letterSpacing: '0.08em',
          }}>
            XP
          </span>
        </div>

        {/* Delete */}
        <button
          onClick={onDelete}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--border-bright)',
            padding: '2px 4px',
            display: 'flex',
            alignItems: 'center',
            flexShrink: 0,
            transition: 'color 0.15s',
          }}
          onMouseEnter={e => (e.currentTarget.style.color = 'var(--status-danger)')}
          onMouseLeave={e => (e.currentTarget.style.color = 'var(--border-bright)')}
        >
          <Trash2 size={11} />
        </button>
      </div>
    </div>
  );
}

export default function QuestLog({ tasks, onToggleTask, onDeleteTask }: QuestLogProps) {
  const completed = tasks.filter(t => t.completed).length;
  const total     = tasks.length;
  const allDone   = total > 0 && completed === total;
  const pct       = total > 0 ? (completed / total) * 100 : 0;

  const activeTasks = tasks
    .filter(t => !t.completed)
    .sort((a, b) => {
      const order = { HIGH: 0, MED: 1, LOW: 2 };
      return order[a.priority] - order[b.priority];
    });

  const doneTasks = tasks.filter(t => t.completed);

  return (
    <div>
      {/* Section header */}
      <div className="arc-section-header">
        <span style={{
          fontFamily: 'var(--font-ui)',
          fontWeight: 700,
          fontSize: 12,
          letterSpacing: '0.2em',
          color: 'var(--text-secondary)',
          textTransform: 'uppercase',
        }}>
          Objective Log
        </span>
        {total > 0 && (
          <span style={{
            marginLeft: 'auto',
            fontFamily: 'var(--font-mono)',
            fontSize: 10,
            color: allDone ? 'var(--status-ok)' : 'var(--text-dim)',
          }}>
            {completed}/{total}
          </span>
        )}
      </div>

      {/* Progress bar */}
      {total > 0 && (
        <div style={{ marginBottom: 14 }}>
          <div className="arc-bar-track" style={{ height: 4 }}>
            <div
              className={`arc-bar-fill ${allDone ? 'arc-bar-quest' : 'arc-bar-xp'}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      )}

      {/* All-clear banner */}
      {allDone && (
        <div
          className="anim-fadein"
          style={{
            marginBottom: 12,
            padding: '10px 14px',
            backgroundColor: 'rgba(74, 170, 110, 0.08)',
            border: '1px solid rgba(74, 170, 110, 0.3)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'var(--status-ok)', flexShrink: 0 }} />
          <span style={{
            fontFamily: 'var(--font-ui)',
            fontWeight: 700,
            fontSize: 12,
            letterSpacing: '0.16em',
            color: 'var(--status-ok)',
            textTransform: 'uppercase',
          }}>
            All objectives complete — extraction ready
          </span>
        </div>
      )}

      {/* Empty state */}
      {tasks.length === 0 && (
        <div style={{
          padding: '36px 20px',
          textAlign: 'center',
          borderTop: '1px solid var(--border-dim)',
          borderBottom: '1px solid var(--border-dim)',
        }}>
          <div style={{
            fontFamily: 'var(--font-ui)',
            fontWeight: 600,
            fontSize: 12,
            letterSpacing: '0.18em',
            color: 'var(--text-dim)',
            textTransform: 'uppercase',
            marginBottom: 8,
          }}>
            No active objectives
          </div>
          <div style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 10,
            color: 'var(--text-dim)',
          }}>
            Submit intel to generate mission tasks
          </div>
        </div>
      )}

      {/* Active tasks */}
      {activeTasks.map((task, i) => (
        <TaskItem
          key={task.id}
          task={task}
          index={i}
          onToggle={() => onToggleTask(task.id)}
          onDelete={() => onDeleteTask(task.id)}
        />
      ))}

      {/* Divider between active and done */}
      {doneTasks.length > 0 && activeTasks.length > 0 && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          margin: '10px 0',
        }}>
          <div style={{ flex: 1, height: 1, backgroundColor: 'var(--border-dim)' }} />
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 9,
            color: 'var(--text-dim)',
            letterSpacing: '0.1em',
            flexShrink: 0,
          }}>
            COMPLETED
          </span>
          <div style={{ flex: 1, height: 1, backgroundColor: 'var(--border-dim)' }} />
        </div>
      )}

      {/* Completed tasks */}
      {doneTasks.map((task, i) => (
        <TaskItem
          key={task.id}
          task={task}
          index={activeTasks.length + i}
          onToggle={() => onToggleTask(task.id)}
          onDelete={() => onDeleteTask(task.id)}
        />
      ))}

      {/* Footer stats */}
      {tasks.length > 0 && (
        <div style={{
          marginTop: 12,
          paddingTop: 10,
          borderTop: '1px solid var(--border-dim)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div style={{ display: 'flex', gap: 12 }}>
            {(['HIGH', 'MED', 'LOW'] as const).map(p => (
              <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <div style={{
                  width: 4, height: 4,
                  borderRadius: '50%',
                  backgroundColor: PRIORITY_CONFIG[p].color,
                  flexShrink: 0,
                }} />
                <span style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 9,
                  color: 'var(--text-dim)',
                }}>
                  {tasks.filter(t => t.priority === p).length}
                </span>
              </div>
            ))}
          </div>
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 9,
            color: 'var(--accent)',
          }}>
            +{doneTasks.reduce((s, t) => s + t.xpReward, 0)} XP SECURED
          </span>
        </div>
      )}
    </div>
  );
}
