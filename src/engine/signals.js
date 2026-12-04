// Scene settings use small mutable cells; they do not trigger UI renders.
export const ref = (value) => ({
  value,
});
export const computed = (read) => ({
  get value() {
    return read();
  },
});
