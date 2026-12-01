import React from "react";

// shows a short message, or nothing when there is no text
function FormMessage({ text }) {
  if (!text) {
    return null;
  }

  return <div className="form-message" role="status">{text}</div>;
}

export default FormMessage;
