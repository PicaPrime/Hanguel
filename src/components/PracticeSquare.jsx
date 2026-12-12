// The practice square from Korean writing notebooks: a box with dashed
// centre guides. Letters are shown, drawn and written inside it.
export default function PracticeSquare({ size = 'md', tone, className = '', children, ...rest }) {
  return (
    <div className={`square square--${size} ${tone ? `square--${tone}` : ''} ${className}`} {...rest}>
      <span className="square__guides" aria-hidden="true" />
      {children}
    </div>
  );
}
