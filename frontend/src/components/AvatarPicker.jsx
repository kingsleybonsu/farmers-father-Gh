import {
  FaPerson,
  FaPersonDress,
  FaTractor,
  FaWheatAwn,
} from 'react-icons/fa6';

const avatarOptions = [
  { id: 'male', label: 'Male', icon: FaPerson },
  { id: 'female', label: 'Female', icon: FaPersonDress },
  { id: 'neutral', label: 'Neutral', icon: FaWheatAwn },
  { id: 'farm', label: 'Farm', icon: FaTractor },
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
