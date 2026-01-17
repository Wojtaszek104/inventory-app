export const delay = async (cb: Promise<unknown>, ms: number = 1000) => {
  return new Promise((resolve) =>
    setTimeout(() => {
      return resolve(cb);
    }, ms)
  );
};
