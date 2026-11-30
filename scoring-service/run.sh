#!/usr/bin/env bash

set -euo pipefail

PORT=8000
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
RUN_DIR="$SCRIPT_DIR/logs"
API_PID_FILE="$RUN_DIR/fastapi.pid"
WORKER_PID_FILE="$RUN_DIR/rabbit-worker.pid"

read_pid() {
    local pid_file="$1"
    if [[ -f "$pid_file" ]]; then
        cat "$pid_file"
    fi
}

stop_pid_file() {
    local pid_file="$1"
    local label="$2"
    local pid
    pid="$(read_pid "$pid_file")"
    if [[ -n "$pid" ]] && kill -0 "$pid" 2>/dev/null; then
        echo "Đang dừng $label (PID $pid)..."
        kill "$pid" 2>/dev/null || true
        for _ in {1..25}; do
            kill -0 "$pid" 2>/dev/null || break
            sleep 0.2
        done
        kill -0 "$pid" 2>/dev/null && kill -9 "$pid" 2>/dev/null || true
    fi
    rm -f "$pid_file"
}

stop_python() {
    stop_pid_file "$API_PID_FILE" "FastAPI"
    stop_pid_file "$WORKER_PID_FILE" "RabbitMQ worker"
    echo "Đã dừng FastAPI và RabbitMQ worker. RabbitMQ trong Docker Compose vẫn chạy."
}

start() {
    if [[ ! -x "$SCRIPT_DIR/.venv/bin/python" || ! -x "$SCRIPT_DIR/.venv/bin/uvicorn" ]]; then
        echo "Không tìm thấy Python dependencies trong $SCRIPT_DIR/.venv; hãy cài requirements trước." >&2
        exit 1
    fi

    mkdir -p "$RUN_DIR"
    if [[ -n "$(read_pid "$API_PID_FILE")" ]] || [[ -n "$(read_pid "$WORKER_PID_FILE")" ]]; then
        stop_python
    fi

    if command -v lsof >/dev/null 2>&1 && lsof -nP -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; then
        echo "Port $PORT đang được tiến trình khác sử dụng; dừng tiến trình đó hoặc chọn port khác." >&2
        exit 1
    fi

    cd "$SCRIPT_DIR"
    echo "Đang khởi động Python RabbitMQ worker; cấu hình broker lấy từ .env..."
    "$SCRIPT_DIR/.venv/bin/python" -u -m app.worker &
    WORKER_PID=$!
    echo "$WORKER_PID" > "$WORKER_PID_FILE"

    echo "Đang khởi động FastAPI tại http://127.0.0.1:$PORT..."
    "$SCRIPT_DIR/.venv/bin/uvicorn" app.main:app --reload --port "$PORT" &
    API_PID=$!
    echo "$API_PID" > "$API_PID_FILE"

    trap 'stop_python' EXIT INT TERM
    echo "FastAPI PID: $API_PID | Python worker PID: $WORKER_PID"
    echo "Nhấn Ctrl+C hoặc chạy ./run.sh stop để dừng dịch vụ."
    wait "$API_PID"
}

case "${1:-}" in
    start)
        start
        ;;
    stop)
        stop_python
        ;;
    *)
        echo "Sử dụng: ./run.sh {start|stop}"
        exit 1
        ;;
esac
