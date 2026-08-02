import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { NavLink, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { loginUser } from "../../authSlicer";
import { useEffect } from "react";

const LoginSchema = z.object({
  emailId: z.string().email({
    message: "Invalid Email",
  }),
  password: z.string().min(8, {
    message: "Password is too weak",
  })
});

function Login() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const {isAuthenticated} = useSelector(state=>state.auth)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(LoginSchema),
  });

  useEffect(()=>{
    if(isAuthenticated){
      navigate('/');
    }
  },[navigate, isAuthenticated])

  const onSubmit = (data) => {
    dispatch(loginUser(data))
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="card w-96 bg-base-200 shadow-xl">
        <div className="card-body">
          <h2 className="card-title justify-center text-3xl">Leetcode</h2>

          <form onSubmit={handleSubmit(onSubmit)}>

            <fieldset className="fieldset mt-4">
              <label htmlFor="emailId" className="label">
                Email
              </label>

              <input
                id="emailId"
                type="email"
                placeholder="john@example.com"
                className={`input w-full ${errors.emailId ? "input-error" : ""}`}
                {...register("emailId")}
              />

              {errors.emailId && (
                <p className="text-error text-sm">{errors.emailId.message}</p>
              )}
            </fieldset>

            <fieldset className="fieldset mt-4">
              <label htmlFor="password" className="label">
                Password
              </label>

              <input
                id="password"
                type="password"
                placeholder="••••••••"
                className={`input w-full ${errors.password ? "input-error" : ""}`}
                {...register("password")}
              />

              {errors.password && (
                <p className="text-error text-sm">{errors.password.message}</p>
              )}
            </fieldset>

            <div className="mt-6">
              <button type="submit" className="btn btn-primary w-full">
                Log In
              </button>
            </div>
          </form>
          <div>
            Don't have an account?{' '}
            <NavLink to="/signup" className="link link-primary">Sign Up</NavLink>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
