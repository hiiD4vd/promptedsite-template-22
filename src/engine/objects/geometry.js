import { Vector3, Box3 } from 'three';
function measureObjectSize(l, e) {
  const t = new Vector3();
  new Box3().setFromObject(l, e).getSize(t);
  return t;
}
export { measureObjectSize };
