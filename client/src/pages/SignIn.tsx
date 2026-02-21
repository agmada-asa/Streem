import Page from "../components/Page/Page";
import Title from "../components/Title/Title";
import { signInWithFacebook, signInWithGoogle, signInWithMicrosoft } from "../utilities/firebase/auth";

function SignIn() {
    return (
        <Page title="Sign In">
            <div className="flex items-center justify-center h-full">
                <div className=" flex flex-col items-center">
                    <Title title="Sign In To Continue" />
                    <div className="flex flex-col m-4 mt-16 w-3/5">
                        {/* SIGN IN WITH GOOGLE BUTTON */}
                        <button onClick={signInWithGoogle} className=" mx-4 my-2  flex flex-row items-center justify-center">
                            <div className="pr-4 mr-auto">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path fill-rule="evenodd" clip-rule="evenodd" d="M12 24C18.6274 24 24 18.6274 24 12C24 5.37258 18.6274 0 12 0C5.37258 0 0 5.37258 0 12C0 18.6274 5.37258 24 12 24ZM12.205 13.44V11.1125H18V12.3C18 15.435 15.435 18 12.3 18C9.165 18 6.6 15.435 6.6 12.3C6.6 9.165 9.165 6.6 12.3 6.6C13.535 6.6 14.675 6.98 15.6725 7.6925L15.8625 7.835L14.4375 9.6875L14.2475 9.545C13.6775 9.165 13.0125 8.9275 12.3 8.9275C10.4475 8.9275 8.975 10.4 8.975 12.2525C8.975 14.105 10.4475 15.5775 12.3 15.5775C13.725 15.5775 14.96 14.7225 15.435 13.44H12.205Z" fill="white" />
                                </svg>
                            </div>
                            <span className=" text-xl mr-auto">Sign In With Google</span>
                        </button>

                        {/* SIGN IN WITH FACEBOOK */}
                        <button onClick={signInWithFacebook} className=" mx-4 my-2 flex flex-row items-center justify-center">
                            <div className="pr-4 mr-auto">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path fill-rule="evenodd" clip-rule="evenodd" d="M12.0001 0C18.616 0 23.9805 5.3851 24.0001 12.0363C23.9824 18.0096 19.6004 22.956 13.8753 23.8544V15.5625H16.6713L17.2033 12.0729H13.8753V9.80884C13.8753 8.85364 14.3393 7.92243 15.8297 7.92243H17.3441V4.95122C17.3441 4.95122 15.9697 4.71522 14.6577 4.71522C11.9161 4.71522 10.1248 6.38723 10.1248 9.41284V12.0721H7.07843V15.5633H10.1248V23.8544C4.3997 22.956 0.0177351 18.0096 5.37005e-05 12.0363C0.0196206 5.3851 5.38413 0 12.0001 0Z" fill="white" />
                                </svg>
                            </div>
                            <span className=" text-xl mr-auto">Sign In With Facebook</span>
                        </button>

                        {/* SIGN IN WITH MICROSOFT */}
                        <button onClick={signInWithMicrosoft} className=" mx-4 my-2  flex flex-row items-center justify-center">
                            <div className="pr-4 mr-auto">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path fill-rule="evenodd" clip-rule="evenodd" d="M12 24C18.6274 24 24 18.6274 24 12C24 5.37258 18.6274 0 12 0C5.37258 0 0 5.37258 0 12C0 18.6274 5.37258 24 12 24ZM12.5 6.5H17.5V11.5H12.5V6.5ZM11.5 12.5H6.5V17.5H11.5V12.5ZM17.5 12.5H12.5V17.5H17.5V12.5ZM11.5 6.5H6.5V11.5H11.5V6.5Z" fill="white" />
                                </svg>
                            </div>
                            <span className=" text-xl mr-auto">Sign In With Mircosoft</span>
                        </button>
                    </div>
                </div>
            </div>
        </Page>
    )
}

export default SignIn