import Modal from '../ui/Modal';
import Button from '../ui/Button';

export default function DeleteAssignmentModal({ assignment, submittedCount, onConfirm, onClose }) {
  return (
    <Modal
      title="Delete this assignment?"
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose} data-autofocus>
            Keep assignment
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            Delete assignment
          </Button>
        </>
      }
    >
      <p className="text-sm">
        <strong className="font-semibold">{assignment.title}</strong> will be removed for every student
        {submittedCount > 0
          ? `, along with ${submittedCount} recorded submission${submittedCount === 1 ? '' : 's'}`
          : ''}
        . This can’t be undone.
      </p>
    </Modal>
  );
}
