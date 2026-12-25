import { RootState, Store } from "@/reducers/Store";
import React, { PropsWithChildren } from "react";
import { useSelector } from "react-redux";
import Modal from "react-modal";
interface IProps {
    children?: React.ReactNode | string;
    isOpen: boolean;
    closeModal: Function;
    page?: string;
    type?: string;
};
interface IState {};

const ModalOrPage: React.FC<IProps> = ({ children, isOpen, closeModal, page, type }: IProps) => {
    const useModal = useSelector((state: RootState) => state.app.settings.useModals);

    const renderWithModal = (): React.ReactNode => {
        return (
            <Modal
                isOpen={isOpen as boolean} 
                onRequestClose={() => closeModal()}
                overlayClassName="modal-backdrop-blur"
                className={`${page} ${type} view-modal form-modal`}
                style={{ }}
                contentLabel={`${type}`}
            >
                    {children}
            </Modal>
        )
    }

    const renderWithoutModal = (): React.ReactNode => {
        return (
            <React.Fragment>
                {children}
            </React.Fragment>
        )
    }

    return (
        <React.Fragment>
        {useModal ? renderWithModal() : renderWithoutModal()}
        </React.Fragment>
    )
}

export default ModalOrPage;