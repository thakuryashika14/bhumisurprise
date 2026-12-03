import React from "react";
import { createRoot } from "react-dom/client";
import Landing from "./Landing.jsx";
import Surprise from "./Surprise.jsx";
import "./styles.css";

const isSurprise = window.location.pathname.startsWith("/surprise");
createRoot(document.getElementById("root")).render(isSurprise ? <Surprise /> : <Landing />);
