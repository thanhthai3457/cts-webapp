import { ReactNode } from "react";
import "./index.css"

const Wrapper = ({
  children,
  maxHeight = "100vh",
}: {
  children: ReactNode;
  maxHeight?: string;
}) => {
  return (
    <div className="wrapper" style={{ maxHeight }}>
      {children}
    </div>
  );
};

export default Wrapper;
