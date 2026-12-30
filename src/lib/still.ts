/** True while motion is paused, by the visitor or by their system setting */
export const isStill = () => document.documentElement.classList.contains('still');
