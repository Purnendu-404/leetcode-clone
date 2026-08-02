import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useDispatch, useSelector } from "react-redux";
import { registerUser } from "../../authSlicer";
import { useEffect, useState } from "react";
import { useNavigate, NavLink } from "react-router";
import { Eye, EyeClosed } from "lucide-react";

const signupSchema = z.object({
  firstName: z.string().min(3, {
    message: "Minimum character should be 3",
  }),
  emailId: z.string().email({
    message: "Invalid Email",
  }),
  password: z.string().min(8, {
    message: "Password is too weak",
  }),
});

function Signup() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const { isAuthenticated, loading } = useSelector((state) => state.auth);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = (data) => {
    dispatch(registerUser(data));
  };

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="card w-96 bg-base-200 shadow-xl">
        <div className="card-body">
          <h2 className="card-title justify-center text-3xl">Leetcode</h2>

          <form onSubmit={handleSubmit(onSubmit)}>
            <fieldset className="fieldset">
              <label htmlFor="firstName" className="label">
                First Name
              </label>

              <input
                id="firstName"
                type="text"
                placeholder="John"
                className={`input w-full ${errors.firstName ? "input-error" : ""}`}
                {...register("firstName")}
              />

              {errors.firstName && (
                <p className="text-error text-sm">{errors.firstName.message}</p>
              )}
            </fieldset>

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
                  {showPassword ? (
                    <Eye />
                  ) : (
                    <EyeClosed />
                  )}
                </button>
              </div>

              {errors.password && (
                <p className="text-error text-sm">{errors.password.message}</p>
              )}
            </fieldset>

            <div className="mt-6">
              <button
                type="submit"
                className={`btn btn-primary w-full ${loading ? "loading" : ""}`}
                disabled={loading}
              >
                {loading ? "Signing Up..." : "Sign Up"}
              </button>
            </div>
          </form>
          <div>
            Already have an account?{" "}
            <NavLink to="/login" className="link link-primary">
              Login
            </NavLink>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Signup;
