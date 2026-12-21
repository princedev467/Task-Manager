import React from 'react';
import { Calendar, Edit3, Trash2, CheckCircle2, Circle, AlertTriangle } from 'lucide-react';

const TaskCard = ({ task, onToggleComplete, onEdit, onDelete }) => {
  const { _id, title, description, completed, dueDate } = task;
  // Older tasks may not have a priority stored yet
  const priority = task.priority || 'medium';

  const formatDate = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Whole days between today and the due date (negative = past)
  const daysUntilDue = () => {
    if (!dueDate) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const taskDate = new Date(dueDate);
    taskDate.setHours(0, 0, 0, 0);
    return Math.round((taskDate - today) / 86400000);
  };

  const days = daysUntilDue();
  const overdue = !completed && days !== null && days < 0;
  const dueToday = !completed && days === 0;

  const dueLabel = () => {
    if (overdue) return days === -1 ? 'Overdue by 1 day' : `Overdue by ${-days} days`;
    if (dueToday) return 'Due today';
    if (!completed && days === 1) return 'Due tomorrow';
    return null;
  };
  const label = dueLabel();

  return (
    <div className={`task-card glass-panel ${completed ? 'task-completed' : ''} ${overdue ? 'task-overdue' : ''} priority-${priority}`}>
      <div className="task-card-body">
        <button
          onClick={() => onToggleComplete(_id, !completed)}
          className={`checkbox-btn ${completed ? 'checked' : ''}`}
          aria-label={completed ? 'Mark task as pending' : 'Mark task as completed'}
        >
          {completed ? (
            <CheckCircle2 className="checkbox-icon icon-checked" size={22} />
          ) : (
            <Circle className="checkbox-icon icon-unchecked" size={22} />
          )}
        </button>

        <div className="task-content">
          <h3 className="task-title">{title}</h3>
          {description && <p className="task-desc">{description}</p>}

          <div className="task-meta">
            <span className={`priority-badge badge-${priority}`}>
              {priority.toUpperCase()}
            </span>

            {dueDate && (
              <span className={`date-badge ${overdue ? 'overdue' : ''} ${dueToday ? 'due-today' : ''}`}>
                {overdue || dueToday ? (
                  <AlertTriangle size={14} className="meta-icon animated-pulse" />
                ) : (
                  <Calendar size={14} className="meta-icon" />
                )}
                <span>{formatDate(dueDate)}</span>
                {label && <span className={overdue ? 'overdue-text' : 'due-today-text'}>{label}</span>}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="task-actions">
        <button onClick={() => onEdit(task)} className="btn-icon btn-edit" title="Edit Task">
          <Edit3 size={18} />
        </button>
        <button onClick={() => onDelete(_id)} className="btn-icon btn-delete" title="Delete Task">
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
};

export default TaskCard;
