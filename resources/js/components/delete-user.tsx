import { Form } from '@inertiajs/react';
import { X } from 'lucide-react';
import { useRef } from 'react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

export default function DeleteUser() {
    const passwordInput = useRef<HTMLInputElement>(null);

    return (
        <section className="grid gap-2 rounded-3xl bg-rose-100 p-5 md:p-6 dark:bg-rose-950">
            <h2 className="text-base leading-6">Hapus akun</h2>
            <p className="text-[15px] leading-5 text-muted-foreground md:text-[13px]">
                Hapus akun dan data profil yang terkait secara permanen.
            </p>
            <div>
                <Dialog>
                    <DialogTrigger asChild>
                        <Button
                            variant="secondary"
                            className="mt-1 w-full text-destructive-foreground helpdesk-surface md:w-auto"
                            data-test="delete-user-button"
                        >
                            Hapus akun
                        </Button>
                    </DialogTrigger>
                    <DialogContent
                        showCloseButton={false}
                        overlayClassName="bg-black/30 backdrop-blur-[2px] motion-reduce:animate-none dark:bg-black/90"
                        className="max-h-[90svh] overflow-y-auto rounded-2xl border-0 helpdesk-surface motion-reduce:animate-none max-md:inset-x-0 max-md:top-auto max-md:bottom-0 max-md:w-full max-md:max-w-none max-md:translate-x-0 max-md:translate-y-0 max-md:rounded-b-none max-md:pt-12"
                        onOpenAutoFocus={(event) => {
                            event.preventDefault();
                            passwordInput.current?.focus();
                        }}
                    >
                        <DialogClose asChild>
                            <button
                                type="button"
                                aria-label="Tutup"
                                className="absolute top-0 left-1/2 flex size-11 -translate-x-1/2 items-center justify-center rounded-lg text-muted-foreground md:top-2 md:right-2 md:left-auto md:translate-x-0"
                            >
                                <span className="h-[5px] w-9 rounded-full helpdesk-surface md:hidden" />
                                <X
                                    aria-hidden="true"
                                    className="hidden size-4 md:block"
                                />
                            </button>
                        </DialogClose>
                        <DialogTitle>Hapus akun Anda?</DialogTitle>
                        <DialogDescription>
                            Akun dan data profil akan dihapus permanen. Masukkan
                            kata sandi untuk mengonfirmasi.
                        </DialogDescription>

                        <Form
                            {...ProfileController.destroy.form()}
                            options={{
                                preserveScroll: true,
                            }}
                            onError={() => passwordInput.current?.focus()}
                            resetOnSuccess
                            className="space-y-6"
                        >
                            {({ resetAndClearErrors, processing, errors }) => (
                                <>
                                    <div className="grid gap-2">
                                        <Label
                                            htmlFor="password"
                                            className="sr-only"
                                        >
                                            Kata sandi
                                        </Label>

                                        <PasswordInput
                                            id="password"
                                            name="password"
                                            aria-invalid={Boolean(
                                                errors.password,
                                            )}
                                            ref={passwordInput}
                                            placeholder="Kata sandi"
                                            autoComplete="current-password"
                                        />

                                        <InputError message={errors.password} />
                                    </div>

                                    <DialogFooter className="gap-2 max-md:flex-col-reverse">
                                        <DialogClose asChild>
                                            <Button
                                                variant="secondary"
                                                onClick={() =>
                                                    resetAndClearErrors()
                                                }
                                            >
                                                Batal
                                            </Button>
                                        </DialogClose>

                                        <Button
                                            variant="destructive"
                                            disabled={processing}
                                            asChild
                                        >
                                            <button
                                                type="submit"
                                                data-test="confirm-delete-user-button"
                                            >
                                                {processing
                                                    ? 'Menghapus…'
                                                    : 'Hapus akun'}
                                            </button>
                                        </Button>
                                    </DialogFooter>
                                </>
                            )}
                        </Form>
                    </DialogContent>
                </Dialog>
            </div>
        </section>
    );
}
