export const allowDebug = () => {
  if (window.location.href.indexOf("localhost") >= 0) {
    return true;
  }
};
