// @ts-nocheck
// The canvas artboards were drawn in a fixed 1440x900 frame with a viewport switcher. On the site the frame is
// the browser window: this keeps the logic's `vw` state, the flare maps and About's --vw in step with it.
export function viewportBridge(Base) {
  return class extends Base {
    componentDidMount() {
      this.__vp = () => {
        const w = window.innerWidth, h = window.innerHeight;
        if (this.state && (this.state.vw !== w || !this.state.mounted)) this.setState({ vw: w, mounted: true });
        for (const im of [this.flareImg, this.flareTopImg]) if (im) { im.setAttribute("width", String(w)); im.setAttribute("height", String(h)); }
        if (this.ab) this.ab.style.setProperty("--vw", w + "px");
        this.flareKey = "";
        clearTimeout(this.__vpT);
        this.__vpT = setTimeout(() => {
          if (this.flareMap) this.flareMap();
          if (this.measure) this.measure();
          if (this.abScroll) this.abScroll();
        }, 60);
      };
      window.addEventListener("resize", this.__vp);
      if (super.componentDidMount) super.componentDidMount();
      this.__vp();
    }
    componentWillUnmount() {
      window.removeEventListener("resize", this.__vp);
      clearTimeout(this.__vpT);
      if (super.componentWillUnmount) super.componentWillUnmount();
    }
  };
}
