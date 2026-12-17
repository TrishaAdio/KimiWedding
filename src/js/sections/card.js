/**
 * card.js — C · the digital patri (invitation card).
 * A lal-paar, gold-bordered card with shola corners. Tap flips it in 3D;
 * on desktop HIGH a scrubbed timeline unfolds it on scroll.
 * Download = html-to-image (dynamically imported) with a pre-rendered
 * fallback; Share = native sheet or WhatsApp deep link.
 */
import { h, tt, esc, on, buzz, asset } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { reveals } from '../utils/reveal.js';
import { shareInvitation } from '../utils/share.js';
import { registerAmbient } from '../core/tier.js';

const cornerSvg = `<svg class="shola-corner" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
  <path d="M4 60 C4 30 30 4 60 4"/>
  <path d="M14 50 C14 32 32 14 50 14"/>
  <circle cx="20" cy="44" r="3.5"/><circle cx="44" cy="20" r="3.5"/>
  <path d="M30 30 c5 -2 8 2 6 6 c-2 4 -8 3 -9 -1 c-1 -3 1 -5 3 -5 Z"/>
</svg>`;

export default function initCard(ctx) {
  const { config, motion } = ctx;
  const sec = document.getElementById('card');
  const g = config.groom;
  const b = config.bride;
  const copy = config.copy.card;

  const eventRows = config.events
    .map(
      (e) =>
        `<div><span ${tt(e.title.bn, e.title.en)}</span><span ${tt(e.date.bn, e.date.en)}</span></div>`
    )
    .join('');

  sec.append(
    h(`<div class="smoke" aria-hidden="true"></div>`),
    h(`<div class="container card-stage">
        <div class="sec-head" data-reveal="fade-up">
          <span class="orn-kicker">${icon('sparkle')}</span>
          <h2 ${tt(config.copy.nav.card.bn, config.copy.nav.card.en)}</h2>
          <p class="h-sub-en en-display">the patri</p>
        </div>

        <div class="patri" ${motion?.isHigh && motion.isDesktop ? '' : 'data-reveal="zoom"'} role="button" tabindex="0"
             aria-label="${esc(copy.flip.bn)}" aria-pressed="false">
          <div class="patri__inner">
            <div class="patri__face patri__front">
              ${cornerSvg.replace('shola-corner', 'shola-corner shola-corner--tl')}
              ${cornerSvg.replace('shola-corner', 'shola-corner shola-corner--tr')}
              ${cornerSvg.replace('shola-corner', 'shola-corner shola-corner--bl')}
              ${cornerSvg.replace('shola-corner', 'shola-corner shola-corner--br')}
              <p class="patri__mono">${esc(g.monogram.bn)} ${icon('heart', 'inline-heart')} ${esc(b.monogram.bn)}</p>
              <p class="patri__names">
                <span ${tt(g.name.bn, g.name.en)}</span><br/>
                <span style="color:var(--gold-deep); font-size:1.1rem" ${tt('ও', '&')}</span><br/>
                <span ${tt(b.name.bn, b.name.en)}</span>
              </p>
              <p class="patri__date" ${tt(config.copy.hero.dateLine.bn, config.copy.hero.dateLine.en)}</p>
              <p class="patri__date" ${tt(config.bengaliDate.bn, config.bengaliDate.en)}</p>
              <p class="patri__flip-hint" ${tt(copy.flip.bn, copy.flip.en)}</p>
            </div>
            <div class="patri__face patri__back">
              <p class="patri__salutation" ${tt(config.invitation.salutation.bn, config.invitation.salutation.en)}</p>
              <p class="patri__text" ${tt(config.invitation.text.bn, config.invitation.text.en)}</p>
              <div class="patri__events">${eventRows}</div>
              <p class="patri__text" style="color:var(--maroon)" ${tt(config.invitation.closing.bn, config.invitation.closing.en)}</p>
            </div>
          </div>
        </div>

        <div class="patri__actions" data-reveal="fade-up">
          <button class="btn btn--solid" type="button" data-act="download">${icon('download')}<span ${tt(copy.download.bn, copy.download.en)}</span></button>
          <button class="btn btn--on-night" type="button" data-act="share">${icon('whatsapp')}<span ${tt(copy.share.bn, copy.share.en)}</span></button>
        </div>
      </div>`)
  );

  reveals(ctx, sec);

  /* tap-to-flip (works on every tier) */
  const patri = sec.querySelector('.patri');
  const flip = () => {
    buzz(8);
    const flipped = patri.classList.toggle('is-flipped');
    patri.setAttribute('aria-pressed', String(flipped));
  };
  on(patri, 'click', flip);
  on(patri, 'keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      flip();
    }
  });

  /* scrubbed 3D unfold — desktop HIGH only, ambient-registered */
  if (motion?.isHigh && motion.isDesktop) {
    const tween = motion.gsap.fromTo(
      patri,
      { rotateX: -42, y: 110, opacity: 0.25 },
      {
        rotateX: 0,
        y: 0,
        opacity: 1,
        ease: 'none',
        scrollTrigger: { trigger: sec, start: 'top 85%', end: 'top 25%', scrub: 0.6 },
      }
    );
    registerAmbient({ minTier: 'high', disable: () => tween.scrollTrigger?.kill() });
  }

  /* actions */
  const [btnDownload, btnShare] = sec.querySelectorAll('.patri__actions .btn');

  on(btnDownload, 'click', async () => {
    buzz(8);
    btnDownload.disabled = true;
    try {
      const wasFlipped = patri.classList.contains('is-flipped');
      patri.classList.remove('is-flipped');
      const { toPng } = await import('html-to-image');
      const dataUrl = await toPng(patri, { pixelRatio: 2, cacheBust: true });
      if (wasFlipped) patri.classList.add('is-flipped');
      const a = document.createElement('a');
      a.download = 'subho-bibaho-card.png';
      a.href = dataUrl;
      a.click();
    } catch {
      // graceful fallback: the pre-rendered card image
      window.open(asset('/media/og/card-fallback.jpg'), '_blank', 'noopener');
    } finally {
      btnDownload.disabled = false;
    }
  });

  on(btnShare, 'click', () => {
    buzz(8);
    const lang = ctx.i18n.lang;
    shareInvitation({ text: config.share.whatsappText[lang], url: config.meta.url });
  });
}
