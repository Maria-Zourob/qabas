// يسمح بمتغيرات CSS مثل "--c" داخل style={{ }}
import "react";
declare module "react" {
  interface CSSProperties {
    [key: `--${string}`]: string | number | undefined;
  }
}
