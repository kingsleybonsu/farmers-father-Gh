import {
  FaPerson,
  FaPersonDress,
  FaTractor,
  FaWheatAwn,
} from 'react-icons/fa6';

const avatarOptions = [
  { id: 'male', label: 'Male', icon: FaPerson, color: '#d9f0ff' },
  { id: 'female', label: 'Female', icon: FaPersonDress, color: '#fce7f3' },
  { id: 'neutral', label: 'Neutral', icon: FaWheatAwn, color: '#e7f6e9' },
  { id: 'farm', label: 'Farm', icon: FaTractor, color: '#fff0d5' },
];

function AvatarPicker({ value, onChange, disabled }) {
  return (
    <div className="avatar-selector-block">
      <span className="avatar-selector-label">Choose avatar style</span>
      <div className="avatar-selector-grid">
        {avatarOptions.map((option) => {
          const Icon = option.icon;
          return (
            <button
              key={option.id}
              type="button"
              className={`avatar-option ${value === option.id ? 'active' : ''}`}
              onClick={() => onChange(option.id)}
              aria-label={`Choose ${option.label} avatar`}
              aria-pressed={value === option.id}
              style={{ backgroundColor: option.color }}
              disabled={disabled}
            >
              <Icon aria-hidden="true" />
              <small>{option.label}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default AvatarPicker;
