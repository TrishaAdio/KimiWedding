/**
 * couple.js — E · পাত্র ও পাত্রী + our story.
 * Desktop: the two profiles slide in from opposite sides and meet at a
 * heart ornament (scrubbed). Mobile: stacked clip reveals. The story
 * timeline draws its gold line on scroll.
 */
import { h, tt, esc, asset } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { reveals } from '../utils/reveal.js';
import { registerAmbient } from '../core/tier.js';

function profileCard(person, tag, photoAlt, side) {
  return `
    <article class="profile" data-side="${side}">
      <span class="profile__tag" ${tt(tag.bn, tag.en)}</span>
      <div class="frame-gold profile__photo">
        <img class="mukut-frame" src="${asset(person.photo)}" alt="${esc(photoAlt)}"
             width="900" height="1200" loading="lazy" decoding="async" />
      </div>
      <div>
        <h3 class="profile__name" ${tt(person.name.bn, person.name.en)}</h3>
        <p class="profile__name-en en-display">${esc(person.name.en)}</p>
      </div>
      <p class="profile__meta" ${tt(person.profession.bn, person.profession.en)}</p>
      <p class="profile__parents" ${tt(person.parents.bn, person.parents.en)}</p>
      <p class="profile__bio" ${tt(person.bio.bn, person.bio.en)}</p>
      <p class="profile__addr" ${tt(person.address.bn, person.address.en)}</p>
    </article>`;
}

export default function initCouple(ctx) {
  const { config, motion } = ctx;
  const sec = document.getElementById('couple');
  const copy = config.copy.couple;

  const storyItems = config.story
    .map(
      (s, i) => `
      <li class="story__item" data-reveal="fade-up" data-reveal-delay="${(i * 0.08).toFixed(2)}">
        <p class="story__when" ${tt(s.when.bn, s.when.en)}</p>
        <p class="story__text" ${tt(s.text.bn, s.text.en)}</p>
      </li>`
    )
    .join('');

  sec.append(
    h(`<div class="container">
        <div class="sec-head" data-reveal="fade-up">
          <span class="orn-kicker">${icon('sparkle')}</span>
          <h2 ${tt(copy.title.bn, copy.title.en)}</h2>
        </div>
        <div class="couple-grid">
          ${profileCard(config.groom, copy.groomTag, config.groom.name.bn, 'left')}
          <div class="couple-heart" aria-hidden="true">${icon('heart')}</div>
          ${profileCard(config.bride, copy.brideTag, config.bride.name.bn, 'right')}
        </div>

        <div class="story container--narrow">
          <div class="sec-head" data-reveal="fade-up">
            <span class="orn-kicker">${icon('sparkle')}</span>
            <h2 ${tt(copy.storyTitle.bn, copy.storyTitle.en)}</h2>
          </div>
          <ol class="story__track" role="list">
            <span class="story__line" aria-hidden="true"></span>
            ${storyItems}
          </ol>
        </div>
      </div>`)
  );

  /* profile entrances: slide-and-meet on desktop, clip reveal on mobile */
  const groom = sec.querySelector('[data-side="left"]');
  const bride = sec.querySelector('[data-side="right"]');
  const heart = sec.querySelector('.couple-heart');

  if (motion && motion.isDesktop) {
    const { gsap } = motion;
    const st = { trigger: sec.querySelector('.couple-grid'), start: 'top 78%', once: true };
    gsap.fromTo(groom, { xPercent: -26, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1.1, ease: ctx.ease, scrollTrigger: st });
    gsap.fromTo(bride, { xPercent: 26, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1.1, ease: ctx.ease, scrollTrigger: st });
    gsap.fromTo(heart, { scale: 0, rotate: -30 }, { scale: 1, rotate: 0, duration: 0.9, delay: 0.5, ease: 'back.out(2)', scrollTrigger: st });
  } else if (motion) {
    [groom, bride].forEach((el, i) => {
      motion.gsap.fromTo(
        el,
        { opacity: 0, clipPath: 'inset(12% 8% 12% 8% round 28px)', y: 30 },
        { opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 0px)', y: 0, duration: 1, delay: i * 0.12, ease: ctx.ease, clearProps: 'clipPath', scrollTrigger: { trigger: el, start: 'top 85%', once: true } }
      );
    });
  } else {
    // LOW tier: reuse the CSS reveal path
    [groom, bride].forEach((el) => el.setAttribute('data-reveal', 'fade-up'));
  }

  /* story line draws itself on scroll (scrubbed) */
  if (motion) {
    const line = sec.querySelector('.story__line');
    const tween = motion.gsap.fromTo(
      line,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: 'none',
        transformOrigin: 'top',
        scrollTrigger: { trigger: sec.querySelector('.story__track'), start: 'top 80%', end: 'bottom 60%', scrub: 0.5 },
      }
    );
    registerAmbient({ minTier: 'medium', disable: () => tween.scrollTrigger?.kill() });
  }

  reveals(ctx, sec);
}
