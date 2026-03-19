"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Plus, Edit, Trash2 } from "lucide-react"
import { UserForm } from "./user-form"
import { deleteUser } from "@/app/actions/user"
import { toast } from "sonner"

export function UserTable({ users, departments }: { users: any[], departments: any[] }) {
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all")
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<any>(null)
  const t = useTranslations("Users")
  const tCommon = useTranslations("Common")

  const filteredUsers = selectedDepartment === "all"
    ? users
    : users.filter(user => user.departmentId === selectedDepartment)

  const handleEdit = (user: any) => {
    setEditingUser(user)
    setIsFormOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure?")) {
      const res = await deleteUser(id)
      if (res.error) toast.error(res.error)
      else toast.success("User deleted")
    }
  }

  const handleAdd = () => {
    setEditingUser(null)
    setIsFormOpen(true)
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center bg-white p-4 rounded-md border">
        <div className="flex items-center gap-4">
          <label className="text-sm font-medium">{t("department")}:</label>
          <Select value={selectedDepartment} onValueChange={(value) => setSelectedDepartment(value)}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder={t("all_departments")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("all_departments")}</SelectItem>
              {departments.map(dept => (
                <SelectItem key={dept.id} value={dept.id}>{dept.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={handleAdd}>
          <Plus className="mr-2 h-4 w-4" />
          {t("add_user")}
        </Button>
      </div>

      <div className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{tCommon("email")}</TableHead>
              <TableHead>{t("role")}</TableHead>
              <TableHead>{t("department")}</TableHead>
              <TableHead className="text-right">{tCommon("actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.email}</TableCell>
                <TableCell>{user.role}</TableCell>
                <TableCell>{user.department?.name || "-"}</TableCell>
                <TableCell className="text-right space-x-2">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(user)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="text-red-600" onClick={() => handleDelete(user.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {filteredUsers.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                  No users found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <UserForm 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        user={editingUser} 
        departments={departments}
      />
    </div>
  )
}
