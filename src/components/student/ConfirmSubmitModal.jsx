import { ExternalLink } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

export default function ConfirmSubmitModal({ assignment, onConfirm, onClose }) {
  return (
    <Modal
      title="Confirm your submission"
      description="This marks the assignment as submitted. You can’t undo it afterwards."
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Not yet</Button>
          <Button variant="primary" onClick={onConfirm} data-autofocus>
            Confirm submission
          </Button>
        </>
      }
    >
      <p className="text-sm">
        You are confirming that you uploaded your work for{' '}
        <strong className="font-semibold">{assignment.title}</strong> to the Google Drive link.
      </p>
      <a
        href={assignment.driveLink}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline"
      >
        Check the Drive link
        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    </Modal>
  );
}
