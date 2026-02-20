'use client';

import { useEffect, useState } from 'react';
import { CheckSquare, Trash2, Swords, Shield, Zap, Star } from 'lucide-react';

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
    color: '#ef4444',
    bgColor: 'rgba(239, 68, 68, 0.1)',
    borderColor: 'rgba(239, 68, 68, 0.3)',
    icon: Swords,
    label: '!!!',
  },
  MED: {
    color: '#f59e0b',
    bgColor: 'rgba(245, 158, 11, 0.1)',
    borderColor: 'rgba(245, 158, 11, 0.3)',
    icon: Shield,
    label: '!!',
  },
  LOW: {
    color: '#60a5fa',
    bgColor: 'rgba(96, 165, 250, 0.1)',
    borderColor: 'rgba(96, 165, 250, 0.3)',
    icon: Zap,
    label: '!',
  },
};

function TaskItem({
  task,
  onToggle,
  onDelete,
}: {
  task: Task;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const [flash, setFlash] = useState(false);
  const config = PRIORITY_CONFIG[task.priority];
  const Icon = config.icon;

  const handleToggle = () => {
    if (!task.completed) {
      setFlash(true);
      setTimeout(() => setFlash(false), 600);
    }
    onToggle();
  };

  return (
    <div
      style={{
        backgroundColor: flash
          ? 'rgba(68, 255, 68, 0.2)'
          : task.completed
          ? 'rgba(255,255,255,0.02)'
          : config.bgColor,
        border: `2px solid ${task.completed ? '#2a2a4a' : config.borderColor}`,
        padding: '10px 12px',
        marginBottom: 6,
        transition: 'all 0.3s ease',
        opacity: task.completed ? 0.5 : 1,
        position: 'relative',
        boxShadow: task.completed ? 'none' : `2px 2px 0 #000`,
      }}
    >
      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <input
          type="checkbox"
          checked={task.completed}
          onChange={handleToggle}
          style={{ marginTop: 2 }}
        />

        {/* Priority icon */}
        <Icon
          size={12}
          style={{ color: config.color, flexShrink: 0, marginTop: 2 }}
        />

        {/* Task text */}
        <div className="flex-1 min-w-0">
          <span
            style={{
              fontSize: 9,
              color: task.completed ? 'var(--text-dim)' : 'var(--text-primary)',
              fontFamily: 'monospace',
              lineHeight: 1.6,
              textDecoration: task.completed ? 'line-through' : 'none',
              wordBreak: 'break-word',
            }}
          >
            {task.text}
          </span>
          <div className="flex gap-2 mt-1 flex-wrap">
            <span
              style={{
                fontSize: 6,
                color: config.color,
                fontFamily: 'monospace',
                letterSpacing: '0.05em',
              }}
            >
              [{task.priority}]
            </span>
            {task.category && (
              <span
                style={{
                  fontSize: 6,
                  color: 'var(--text-dim)',
                  fontFamily: 'monospace',
                }}
              >
                {task.category}
              </span>
            )}
          </div>
        </div>

        {/* XP reward */}
        <div className="flex items-center gap-1 flex-shrink-0">
          <Star size={8} style={{ color: '#ffd700' }} />
          <span style={{ fontSize: 7, color: '#ffd700', fontFamily: 'monospace' }}>
            {task.xpReward}
          </span>
        </div>

        {/* Delete button */}
        <button
          onClick={onDelete}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: '#4a4a6a',
            padding: 2,
            display: 'flex',
            alignItems: 'center',
            flexShrink: 0,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#ef4444')}
          onMouseLeave={(e) => (e.currentTarget.style.color = '#4a4a6a')}
        >
          <Trash2 size={10} />
        </button>
      </div>

      {/* Completion overlay effect */}
      {task.completed && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: 0,
            right: 0,
            height: 1,
            backgroundColor: 'var(--text-dim)',
            pointerEvents: 'none',
          }}
        />
      )}
    </div>
  );
}

export default function QuestLog({ tasks, onToggleTask, onDeleteTask }: QuestLogProps) {
  const completedCount = tasks.filter((t) => t.completed).length;
  const totalCount = tasks.length;
  const allDone = totalCount > 0 && completedCount === totalCount;

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-3">
        <span className="section-header" style={{ marginBottom: 0, borderBottom: 'none' }}>
          ⚔ Quest Log
        </span>
        {totalCount > 0 && (
          <span style={{ fontSize: 7, color: 'var(--text-dim)', fontFamily: 'monospace' }}>
            {completedCount}/{totalCount} COMPLETE
          </span>
        )}
      </div>

      {/* Progress bar */}
      {totalCount > 0 && (
        <div
          style={{
            height: 6,
            backgroundColor: '#0d0d1a',
            border: '1px solid var(--border-color)',
            marginBottom: 12,
            overflow: 'hidden',
          }}
        >
          <div
            className="xp-bar-fill"
            style={{
              height: '100%',
              width: `${(completedCount / totalCount) * 100}%`,
              backgroundColor: allDone ? '#44ff44' : '#3b82f6',
            }}
          />
        </div>
      )}

      {/* Empty state */}
      {tasks.length === 0 && (
        <div
          style={{
            textAlign: 'center',
            padding: '40px 20px',
            color: 'var(--text-dim)',
          }}
        >
          <div style={{ fontSize: 24, marginBottom: 12, opacity: 0.3 }}>📜</div>
          <div style={{ fontSize: 8, fontFamily: 'monospace', lineHeight: 2 }}>
            NO QUESTS ACTIVE
          </div>
          <div style={{ fontSize: 7, fontFamily: 'monospace', marginTop: 8, opacity: 0.6 }}>
            Dump your thoughts above
          </div>
          <div style={{ fontSize: 7, fontFamily: 'monospace', opacity: 0.6 }}>
            to generate quests
          </div>
        </div>
      )}

      {/* All done state */}
      {allDone && (
        <div
          style={{
            textAlign: 'center',
            padding: '12px',
            marginBottom: 12,
            backgroundColor: 'rgba(68, 255, 68, 0.1)',
            border: '2px solid rgba(68, 255, 68, 0.4)',
            fontFamily: 'monospace',
          }}
        >
          <div style={{ fontSize: 9, color: '#44ff44' }}>★ ALL QUESTS COMPLETE ★</div>
          <div style={{ fontSize: 7, color: 'var(--text-dim)', marginTop: 4 }}>
            Hero status achieved!
          </div>
        </div>
      )}

      {/* Task list */}
      <div>
        {/* Active tasks first */}
        {tasks
          .filter((t) => !t.completed)
          .sort((a, b) => {
            const order = { HIGH: 0, MED: 1, LOW: 2 };
            return order[a.priority] - order[b.priority];
          })
          .map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={() => onToggleTask(task.id)}
              onDelete={() => onDeleteTask(task.id)}
            />
          ))}

        {/* Completed tasks */}
        {tasks.filter((t) => t.completed).map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            onToggle={() => onToggleTask(task.id)}
            onDelete={() => onDeleteTask(task.id)}
          />
        ))}
      </div>

      {/* Stats footer */}
      {tasks.length > 0 && (
        <div
          style={{
            marginTop: 12,
            paddingTop: 8,
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontSize: 6, color: 'var(--text-dim)', fontFamily: 'monospace' }}>
            HIGH: {tasks.filter((t) => t.priority === 'HIGH').length} |
            MED: {tasks.filter((t) => t.priority === 'MED').length} |
            LOW: {tasks.filter((t) => t.priority === 'LOW').length}
          </span>
          <span style={{ fontSize: 6, color: '#ffd700', fontFamily: 'monospace' }}>
            +{tasks.filter((t) => t.completed).reduce((sum, t) => sum + t.xpReward, 0)} XP earned
          </span>
        </div>
      )}
    </div>
  );
}
