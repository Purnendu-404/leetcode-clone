import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { NavLink, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { loginUser } from "../store/authSlice";
import { useEffect, useState } from "react";
import { Eye, EyeClosed } from "lucide-react";

const LoginSchema = z.object({
  emailId: z.string().email({
    message: "Invalid Email",
  }),
  password: z.string().min(8, {
    message: "Password is too weak",
  }),
});

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(LoginSchema),
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/");
    }
  }, [navigate, isAuthenticated]);

  const onSubmit = (data) => {
    dispatch(loginUser(data));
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

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  // Added pr-10 (padding-right) to make space for the button
                  className={`input input-bordered w-full pr-10 ${errors.password ? "input-error" : ""}`}
                  {...register("password")}
                />

                <button
                  type="button"
                  className="absolute top-1/2 right-3 transform -translate-y-1/2 text-gray-500 hover:text-gray-700" // Added transform for better centering, styling
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"} // Accessibility
                >
                  {showPassword ? <Eye /> : <EyeClosed />}
                </button>
              </div>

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
            Don't have an account?{" "}
            <NavLink to="/signup" className="link link-primary">
              Sign Up
            </NavLink>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
