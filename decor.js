// Decorative artwork is shared by each instance.
const decorationPaths = {
  spark: 'M12 1Q13.2 10.8 23 12Q13.2 13.2 12 23Q10.8 13.2 1 12Q10.8 10.8 12 1Z',
  star: 'M12 2l2.9 6.9 7.1.6-5.4 4.7 1.7 7.1L12 17.6 5.7 21.3l1.7-7.1L2 9.5l7.1-.6z',
};
function addDecorations(parent, type, count) {
  const ns = 'http://www.w3.org/2000/svg';
  for (let i = 1; i <= count; i++) {
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', type + ' ' + type + '-' + i);
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const shape = document.createElementNS(ns, 'path');
    shape.setAttribute('d', decorationPaths[type]);
    svg.appendChild(shape);
    parent.appendChild(svg);
  }
}
addDecorations(document.querySelector('.card'), 'spark', 3);
addDecorations(document.querySelector('.stars'), 'star', 7);
