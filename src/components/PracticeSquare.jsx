// The practice square from Korean writing notebooks: a box with dashed
// centre guides. Letters are shown, drawn and written inside it.
// Pass as="button" for a square that does something when tapped.
export default function PracticeSquare({ as: Tag = 'div', size = 'md', tone, className = '', children, ...rest }) {
  return (
    <Tag className={`square square--${size} ${tone ? `square--${tone}` : ''} ${className}`} {...rest}>
      <span className="square__guides" aria-hidden="true" />
      {children}
    </Tag>
  );
}
