'use client';

import React, { useEffect } from 'react';
import { ReportSubmissionForm } from './frontend_ReportSubmissionForm';
import { ConfirmationScreen } from './frontend_ConfirmationScreen';
import { useReportSubmission } from './frontend_useReportSubmission';

export function App() {
  const { response, reset } = useReportSubmission();
  const [showConfirmation, setShowConfirmation] = React.useState(false);

  // Show confirmation screen when response is available
  useEffect(() => {
    if (response) {
      setShowConfirmation(true);
    }
  }, [response]);

  const handleSubmitSuccess = () => {
    // Form component calls this callback, confirmation will show via response state
  };

  const handleSubmitAnother = () => {
    setShowConfirmation(false);
    reset();
  };

  return (
    <>
      {showConfirmation && response ? (
        <ConfirmationScreen 
          response={response}
          onSubmitAnother={handleSubmitAnother}
        />
      ) : (
        <ReportSubmissionForm onSubmitSuccess={handleSubmitSuccess} />
      )}
    </>
  );
}

export default App;
