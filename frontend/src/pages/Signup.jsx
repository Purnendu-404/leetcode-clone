import { useForm } from "react-hook-form";

function Signup() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  return (
    <form onSubmit={handleSubmit((data) => console.log(data))}>
      <input {...register("firstName")} placeholder="Enter the name: " />
      <input {...register("email")} placeholder="Enter the email: " />
      <input {...register("password")} placeholder="Enter the password: " />
      <button type="submit" className="btn">
        Submit
      </button>
    </form>
  );
}

export default Signup;
