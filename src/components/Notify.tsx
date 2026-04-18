import React from 'react';
import "../styles/notification.css";


interface NotifyProps {
  message: string;
  callback: (val: boolean) => void;
  submitCallback: (val: boolean) => void;
}

function Notify({ message, callback , submitCallback}: NotifyProps) {
  return (
    <div className="box">
      <p>{message || "test message"}</p>
      <button onClick={() => { callback(false); submitCallback(false); }}>Ok</button>
    </div>
  )
}

export default Notify