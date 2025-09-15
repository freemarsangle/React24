import {Link, useNavigate, useParams} from 'react-router-dom';
import {fetchEvent, updateEvent, queryClient} from "../../util/http";
import Modal from '../UI/Modal.jsx';
import EventForm from './EventForm.jsx';
import {useQuery, useMutation} from "@tanstack/react-query";
import ErrorBlock from "../UI/ErrorBlock";

export default function EditEvent() {
    const navigate = useNavigate();
    const params = useParams();
    const {data, isPending, isError, error} = useQuery({
        queryKey: ['events', params.id],
        queryFn: ({signal}) => fetchEvent({signal, id: params.id}),
        staleTime:10000
    //    数据储存在浏览器里面的时间
    });

    const {mutate} = useMutation({
        mutationFn: updateEvent,
        onMutate: async (data) => {
            const newEvent = data.event;
            await queryClient.cancelQueries({queryKey: ['events', params.id]});
            const previousEvent = queryClient.getQueryData(['events', params.id]);

            queryClient.setQueryData(['events', params.id], newEvent);
            return {previousEvent}
        },
        onError: (error, data, context) => {
            queryClient.setQueryData(['events', params.id], context.previousEvent);
        },
        onSettled: () => {
            queryClient.invalidateQueries(['events', params.id]);
        }
    })

    function handleSubmit(formData) {
        mutate({id: params.id, event: formData});
        navigate('../');
    }

    function handleClose() {
        navigate('../');
    }

    let content;

    if (isError) {
        content = (
            <>
                <ErrorBlock
                    title="Failed to load event"
                    message={error.info?.message ||
                    'Failed to load event,please check your inputs and try again later.'}/>
                <div className="form-actions">
                    <Link to="../" className="button">
                        Okay
                    </Link>

                </div>
            </>

        )
    }

    if (data) {
        content = (
            <EventForm inputData={data} onSubmit={handleSubmit}>
                <Link to="../" className="button-text">
                    Cancel
                </Link>
                <button type="submit" className="button">
                    Update
                </button>
            </EventForm>
        )
    }

    return (
        <Modal onClose={handleClose}>
            {content}
        </Modal>
    );
}

//下面是router方法：
export function loader({params}){
    return queryClient.fetchQuery({
        queryKey: ['events', params.id],
        queryFn: ({signal}) => fetchEvent({signal, id: params.id})
    })
}
