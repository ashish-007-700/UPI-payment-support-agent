// CreateTransactionForm Component - form to create new transaction
import { useForm } from 'react-hook-form';

function CreateTransactionForm() {
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = (data) => {
    // TODO: Implement form submission
  };

  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)}>
        {/* TODO: Implement form fields */}
      </form>
    </div>
  );
}

export default CreateTransactionForm;
