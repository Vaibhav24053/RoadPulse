import React, { useEffect } from 'react';
import { ReportSubmissionForm } from './ReportSubmissionForm';
import { ConfirmationScreen } from './ConfirmationScreen';
import { useReportSubmission } from './useReportSubmission';

export function ReportSubmissionPage() {
  const hookState = useReportSubmission();
  const { response, reset } = hookState;
  const [showConfirmation, setShowConfirmation] = React.useState(false);

  // Show confirmation screen when response is available
  useEffect(() => {
    if (response) {
      setShowConfirmation(true);
    }
  }, [response]);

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
        <ReportSubmissionForm hookState={hookState} />
      )}
    </>
  );
}
