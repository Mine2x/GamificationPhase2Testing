import { ConstantInfo, Constants } from "@/types/constant";
import { ConstantFormData } from "./AddConstantDialog";

export interface SearchConstantsProps {
  searchTerm: string;
  setSearchTermAction: (searchTerm: string) => void;
}

export interface ConstantsCardProps {
  isSystemAdmin: boolean;
  initialConstants: Constants;
}

export interface EditConstantFormProps {
  loading: boolean;
  isSystemAdmin: boolean;
  constantKey: string;
  constantInfo: ConstantInfo;
  onSave: (updatedInfo: Partial<ConstantInfo>) => void;
  onCancel: () => void;
}

export interface AddConstantDialogProps {
  loading: boolean;
  isOpen: boolean;
  setIsOpenAction: (isOpen: boolean) => void;
  onSubmitAction: (constantData: ConstantFormData) => void;
}
