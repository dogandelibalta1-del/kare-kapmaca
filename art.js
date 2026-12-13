export const icons = {
  gold: '<path fill="#ffa009" stroke="#a54c09" stroke-width="1.5" stroke-linejoin="round" d="M12 2l3.2 6.1 6.8 1-5 5 1.2 7L12 18l-6.2 3.1L7 14 2 9l6.8-.9Z"/><path fill="#ffeb48" stroke="#fff59d" stroke-linejoin="round" d="M12 1.6l3 6.3 7 .7-5.1 4.8 1.4 6.9L12 17l-6.3 3.3L7 13.4 2 8.6l7-.7Z"/><path fill="#ffb109" d="M12 11l6 9-6-3-6 3zM12 11l10-2-5 4.5z"/><path fill="#fff" d="M12 3v8L4 9l5-1z"/>',
  bomb: '<path fill="none" stroke="#ffb852" stroke-width="1.7" d="M12 8Q14 1 18 5"/><path fill="#ffed5a" d="M18 0l1.5 3L23 2l-2 3 3 2-4 .2-.5 3L17 7l-3 1 2-3-2-3 3 1z"/><path fill="#ffa623" d="M9 8l2-4 5 2-2 5z"/><circle cx="10" cy="14" r="8" fill="#141530" stroke="#ffa143"/><circle cx="9" cy="12.5" r="6.2" fill="#424880"/><ellipse cx="7" cy="11" rx="2.6" ry="1.6" transform="rotate(-35 7 11)" fill="#d5f7ff"/><path d="M4 17Q10 22 16 16" fill="none" stroke="#885aff"/>',
  trap: '<path d="M2 6l5 5 2-6 3 6 3-6 2 6 5-5-3 12-7 4-7-4z" fill="#a033e8" stroke="#f8cdff" stroke-linejoin="round" stroke-width="1.3"/><path fill="#fa8eff" d="M3 8l4 4 2-6 3 6 3-6 2 6 4-4-3 7H6z"/><path d="M12 12l3 4-3 4-3-4z" fill="white"/>',
  lock: '<path d="M6 12V8a6 6 0 0112 0v4" stroke="#fff" stroke-width="3" fill="none"/><rect x="3" y="10" width="18" height="12" rx="3" fill="#fff"/><path d="M12 14v4" stroke="#58648e" stroke-width="3" stroke-linecap="round"/>',
  gear: '<path fill="none" stroke="white" stroke-width="4" d="M12 1v5m0 12v5M1 12h5m12 0h5M4 4l4 4m8 8 4 4M4 20l4-4m8-8 4-4"/><circle cx="12" cy="12" r="7" fill="none" stroke="white" stroke-width="4"/>',
};
export const icon = (t) =>
  '<svg viewBox="0 0 24 24" class="item-icon">' + icons[t] + "</svg>";
