import {
  Vector3,
  Triangle,
  BufferGeometry,
  MathUtils,
  Float32BufferAttribute,
} from 'three';
const edgeVertexA = new Vector3();
const edgeVertexB = new Vector3();
const edgeVertexC = new Vector3();
const edgeTriangle = new Triangle();
class AnimatedEdgesGeometry extends BufferGeometry {
  constructor(e = null, t = 1) {
    if (
      (super(),
      (this.type = 'EdgesGeometry'),
      (this.parameters = {
        geometry: e,
        thresholdAngle: t,
      }),
      e !== null)
    ) {
      const o = Math.pow(10, 4),
        s = Math.cos(MathUtils.DEG2RAD * t),
        n = e.getIndex(),
        u = e.getAttribute('position'),
        d = n ? n.count : u.count,
        f = [0, 0, 0],
        p = ['a', 'b', 'c'],
        r = Array.from({
          length: 3,
        }),
        c = {},
        g = [],
        y = [];
      for (let m = 0; m < d; m += 3) {
        n
          ? ((f[0] = n.getX(m)), (f[1] = n.getX(m + 1)), (f[2] = n.getX(m + 2)))
          : ((f[0] = m), (f[1] = m + 1), (f[2] = m + 2));
        const { a: a, b: b, c: c2 } = edgeTriangle;
        if (
          (a.fromBufferAttribute(u, f[0]),
          b.fromBufferAttribute(u, f[1]),
          c2.fromBufferAttribute(u, f[2]),
          edgeTriangle.getNormal(edgeVertexC),
          (r[0] = `${Math.round(a.x * o)},${Math.round(a.y * o)},${Math.round(a.z * o)}`),
          (r[1] = `${Math.round(b.x * o)},${Math.round(b.y * o)},${Math.round(b.z * o)}`),
          (r[2] = `${Math.round(c2.x * o)},${Math.round(c2.y * o)},${Math.round(c2.z * o)}`),
          !(r[0] === r[1] || r[1] === r[2] || r[2] === r[0]))
        )
          for (let E = 0; E < 3; E++) {
            const D = (E + 1) % 3,
              U = r[E],
              V = r[D],
              F = edgeTriangle[p[E]],
              J = edgeTriangle[p[D]],
              ee = `${U}_${V}`,
              q = `${V}_${U}`;
            q in c && c[q]
              ? (edgeVertexC.dot(c[q].normal) <= s &&
                  (g.push(F.x, F.y, F.z),
                  y.push(f[E]),
                  g.push(J.x, J.y, J.z),
                  y.push(f[D])),
                (c[q] = null))
              : ee in c ||
                (c[ee] = {
                  index0: f[E],
                  index1: f[D],
                  normal: edgeVertexC.clone(),
                });
          }
      }
      for (const m in c)
        if (c[m]) {
          const { index0: index0, index1: index1 } = c[m];
          edgeVertexA.fromBufferAttribute(u, index0);
          edgeVertexB.fromBufferAttribute(u, index1);
          g.push(edgeVertexA.x, edgeVertexA.y, edgeVertexA.z);
          y.push(index0);
          g.push(edgeVertexB.x, edgeVertexB.y, edgeVertexB.z);
          y.push(index1);
        }
      this.setAttribute('position', new Float32BufferAttribute(g, 3));
      for (const m of ['skinIndex', 'skinWeight']) {
        const S = e.getAttribute(m);
        if (!S) continue;
        const itemSize = S.itemSize,
          k = new Float32Array(y.length * itemSize);
        for (let E = 0; E < y.length; E++) {
          const D = y[E];
          for (let U = 0; U < itemSize; U++)
            k[E * itemSize + U] = S.getComponent(D, U);
        }
        this.setAttribute(m, new Float32BufferAttribute(k, itemSize));
      }
    }
  }
  copy(e) {
    super.copy(e);
    this.parameters = Object.assign({}, e.parameters);
    return this;
  }
}
export {
  edgeVertexA,
  edgeVertexB,
  edgeVertexC,
  edgeTriangle,
  AnimatedEdgesGeometry,
};
