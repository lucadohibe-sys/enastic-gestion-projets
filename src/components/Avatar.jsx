export default function Avatar({ member, size = 'normal' }) {
  if (!member) return <span className={`avatar avatar-${size} avatar-empty`}>?</span>;
  return (
    <span className={`avatar avatar-${size}`} style={{ backgroundColor: member.color }} title={member.name}>
      {member.initials}
    </span>
  );
}
