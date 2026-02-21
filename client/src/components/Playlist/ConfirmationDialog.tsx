import { ConfirmationDialogProps } from "../../interfaces/props/ConfirmationDialog";

const ConfirmationDialog = ({ title, completeAction, cancelAction, completeActionBtnText, cancelActionBtnText, completeActionBtnColour, cancelActionBtnColour} : ConfirmationDialogProps) => {
    return(
        <div className="fixed w-full h-full flex left-0 top-0 z-50 bg-slate-50 bg-opacity-25 justify-center items-center" style={{
            flexFlow: "column nowrap"
        }}>
            <div className="fixed z-20 bg-slate-950 rounded-md p-10 max-w-md">
                <h2 className=" font-bold text-4xl">{title}</h2>
                <div className="flex flex-row items-center justify-center my-4">
                    <button className={`mx-2 bg-${completeActionBtnColour}-500 hover:bg-${completeActionBtnColour}-600`} onClick={completeAction}>{completeActionBtnText}</button>
                    <button className={`mx-2 bg-${cancelActionBtnColour}-500 hover:bg-${cancelActionBtnColour}-600`} onClick={cancelAction}>{cancelActionBtnText}</button>
                </div>
            </div>
        </div>
    )
}
export default ConfirmationDialog