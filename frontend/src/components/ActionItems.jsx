import React from 'react';

const ActionItems = ({ actionItems }) => {
  if (!actionItems || actionItems.length === 0) return null;

  return (
    <div className="action-items-card card">
      <div className="card-header">
        <h5 className="mb-0">
          <i className="bi bi-list-check me-2"></i>
          Action Items
        </h5>
      </div>
      <ul className="list-group list-group-flush">
        {actionItems.map((item, index) => (
          <li key={item._id || item.id || index} className={`action-item list-group-item ${item.completed ? 'completed' : ''}`}>
            <div className="d-flex align-items-center">
              <input 
                type="checkbox" 
                checked={item.completed} 
                onChange={() => {}} 
                className="form-check-input action-checkbox"
              />
              <span className="action-description flex-grow-1">
                {item.description}
              </span>
              {item.dueDate && (
                <span className="action-due-date">
                  <i className="bi bi-calendar me-1"></i>
                  {new Date(item.dueDate).toLocaleDateString()}
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ActionItems;