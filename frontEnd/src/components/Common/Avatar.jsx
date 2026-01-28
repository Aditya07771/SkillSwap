import './Common.css';

const Avatar = ({ src, name, size = 'md', online = false }) => {
  const initials = name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className={`avatar avatar-${size}`}>
      {src ? (
        <img src={src} alt={name} className="avatar-img" />
      ) : (
        <span className="avatar-initials">{initials}</span>
      )}
      {online && <span className="avatar-online"></span>}
    </div>
  );
};

export default Avatar;