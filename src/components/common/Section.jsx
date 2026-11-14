import PropTypes from 'prop-types';
import FadeInSection from './FadeInSection.jsx';

/**
 * Every content section on the page uses this one wrapper: eyebrow, title,
 * lead, then the section's own cards.
 *
 * There is deliberately no panel around the section. There used to be one
 * big glass panel holding the smaller glass cards, and it hid the ocean for
 * the whole time anyone was reading — the cards float directly on the water
 * now, with the scene visible between them.
 *
 * Only the header fades in here; each section's cards carry their own reveal.
 * (Fading the whole section as one element also meant a very tall section
 * needed a large slice on screen before any of it appeared.)
 */
export default function Section({ id, eyebrow, title, lead, children, wide = false }) {
  const headingId = `${id}-heading`;

  return (
    <section id={id} className="section" aria-labelledby={headingId}>
      <div className="container" style={wide ? { maxWidth: '1320px' } : undefined}>
        <FadeInSection as="header" className="section__header">
          {eyebrow && <p className="section__eyebrow">{eyebrow}</p>}
          <h2 id={headingId} className="section__title">
            {title}
          </h2>
          {lead && <p className="section__lead">{lead}</p>}
        </FadeInSection>
        {children}
      </div>
    </section>
  );
}

Section.propTypes = {
  id: PropTypes.string.isRequired,
  eyebrow: PropTypes.string,
  title: PropTypes.string.isRequired,
  lead: PropTypes.string,
  children: PropTypes.node,
  wide: PropTypes.bool,
};
