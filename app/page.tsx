import Layout from "@/components/common/Layout"
import LoginForm from "@/components/common/LoginForm"

const page = () => {
  return (
    <Layout>
      <div className="w-full flex justify-center items-center min-h-[70vh]">
        <LoginForm />
      </div>
    </Layout>

  )
}

export default page